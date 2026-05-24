"use client"
import { DashboardSectionTitle } from "@/components/elements/Typography"
import { ProfileInputBox } from "@/components/fragments/Box"
import { ProfileInput } from "@/components/elements/Input"
import { PrimaryButton, GradientButton, SaveButton } from "@/components/elements/Button"
import { useUser } from "@/hooks/context/dashboardContext"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation";
import { baseUrl } from "@/lib/base_url";
import * as Sentry from "@sentry/nextjs";

interface UserProfile {
  full_name: string;
  email: string;
  tanggal_lahir?: Date;
  no_wa?: string;
  discord_id?: string;
  alamat?: string;
  institution: string;
  jurusan?: string;
  NIM?: string;
}

interface AllowedUpdateFields {
  full_name?: string;
  institution?: string;
  jurusan?: string;
  discord_id?: string;
  no_wa?: string;
  tanggal_lahir?: Date;
  alamat?: string;
  NIM?: string;
}

interface ParticipantRequirement {
  participant_requirement_id: string;
  requirement_name: string;
  description: string;
  participant_submission: {
    file_path: string;
  }
}

export default function ProfilePage() {
  const { user, mutate } = useUser();
  const [originalData, setOriginalData] = useState<UserProfile | null>(null);
  const [profileData, setProfileData] = useState<UserProfile>({
    full_name: user?.full_name || "",
    email: user?.email || "",
    institution: user?.institution || "",
  });
  const [participantRequirements, setParticipantRequirements] = useState<ParticipantRequirement[]>([]);
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const isSavingRef = useRef(false);
  // Initialize original data when user is loaded
  useEffect(() => {
    if (user && !originalData) {
      const initialData: UserProfile = {
        full_name: user.full_name || "",
        email: user.email || "",
        institution: user.institution || "",
        tanggal_lahir: user.tanggal_lahir ? new Date(user.tanggal_lahir) : undefined,
        no_wa: user.no_wa || "",
        discord_id: user.discord_id || "",
        alamat: (user as any).alamat || "",
        jurusan: user.jurusan || "",
        NIM: (user as any).NIM || "",
      };
      setOriginalData(initialData);
      setProfileData(initialData);
    }

    const fetchParticipantRequirements = async () => {
      setIsFetching(true);
      const response = await fetch(`${baseUrl}/api/participant-requirements`);
      const data = await response.json();
      if (!response.ok) {
        setIsFetching(false);
        setError('Server Error: Failed to fetch participant requirements');
        return;
      }

      const requirements = data.data.requirements;
      const parsedRequirements: ParticipantRequirement[] = requirements.map((requirement: any) => ({
        participant_requirement_id: requirement.participant_requirement_id,
        requirement_name: requirement.requirement_name,
        description: requirement.description,
        participant_submission: {
          file_path: ""
        }
      }));

      // fetch participant submissions
      const submissions = await fetch(`${baseUrl}/api/participant-submissions?requirement_id=${parsedRequirements[0].participant_requirement_id}&participant_id=${user?.participant_id}`, {
        credentials: 'include'
      });
      if (!submissions.ok) {
        setIsFetching(false);
        setError('Server Error: Failed to fetch participant submissions');
        return;
      }
      const submissionsData = await submissions.json();

      const userSubmissions = submissionsData.data.submissions;

      // update parsedRequirements with userSubmission
      if (userSubmissions.length > 0) {
        parsedRequirements.forEach((requirement) => {
          const userSubmission = userSubmissions.find((submission: any) => submission.participant_requirement.participant_requirement_id === requirement.participant_requirement_id);
          const file_path = userSubmission.participant_submission_file_path;
          requirement.participant_submission.file_path = file_path;
        });
      }

      setParticipantRequirements(parsedRequirements);

      setIsFetching(false);
    };

    fetchParticipantRequirements();
  }, [user, originalData]);

  // Track changes by comparing with original data
  useEffect(() => {
    if (!originalData) return;

    const changes = new Set<string>();

    // Check each field for changes
    if (profileData.full_name !== originalData.full_name) changes.add('full_name');
    if (profileData.institution !== originalData.institution) changes.add('institution');
    if (profileData.jurusan !== originalData.jurusan) changes.add('jurusan');
    if (profileData.NIM !== originalData.NIM) changes.add('NIM');
    if (profileData.alamat !== originalData.alamat) changes.add('alamat');
    if (profileData.no_wa !== originalData.no_wa) changes.add('no_wa');
    if (profileData.discord_id !== originalData.discord_id) changes.add('discord_id');

    // Handle date comparison
    const originalDate = originalData.tanggal_lahir?.toISOString().split('T')[0];
    const currentDate = profileData.tanggal_lahir?.toISOString().split('T')[0];
    if (originalDate !== currentDate) changes.add('tanggal_lahir');

    if (file) {
      changes.add('file');
    }

    setChangedFields(changes);
  }, [profileData, originalData, file]);

  // Get only the changed fields for API call
  const getChangedFields = (): AllowedUpdateFields => {
    if (!originalData) return {};

    const changedData: AllowedUpdateFields = {};

    changedFields.forEach(field => {
      switch (field) {
        case 'full_name':
          changedData.full_name = profileData.full_name;
          break;
        case 'institution':
          changedData.institution = profileData.institution;
          break;
        case 'jurusan':
          changedData.jurusan = profileData.jurusan;
          break;
        case 'NIM':
          changedData.NIM = profileData.NIM;
          break;
        case 'alamat':
          changedData.alamat = profileData.alamat;
          break;
        case 'no_wa':
          changedData.no_wa = profileData.no_wa;
          break;
        case 'discord_id':
          changedData.discord_id = profileData.discord_id;
          break;
        case 'tanggal_lahir':
          changedData.tanggal_lahir = profileData.tanggal_lahir;
          break;
      }
    });

    return changedData;
  };

  const handleSave = async () => {
    if (changedFields.size === 0 || isLoading || isSavingRef.current) return;

    isSavingRef.current = true;
    setIsLoading(true);
    setError(null); // Clear any previous errors

    try {
      const changedData = getChangedFields();

      const response = await fetch(`${baseUrl}/api/auth/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Credentials': 'true' },
        body: JSON.stringify(changedData),
        credentials: 'include'
      });

      if (!response.ok) {
        setError('Failed to update profile');
        return;
      }

      // handle file save first
      if (file) {
        const fileSaved = await handleFileSave();
        if (!fileSaved) {
          return;
        }
      }

      // Update original data with new values
      setOriginalData(profileData);
      setChangedFields(new Set());

      // Mutate SWR cache to update the context
      await mutate();

      // Show success message or handle response

      // Navigate after successful save
      router.push('/dashboard/profile');
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('An error occurred while saving');
      Sentry.captureException(error)
    } finally {
      setIsLoading(false);
      isSavingRef.current = false;
    }
  };

  const handleFileSave = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('participant_requirement_id', participantRequirements[0].participant_requirement_id);

    const res = await fetch(`${baseUrl}/api/participant-submissions`, {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });
    if (!res.ok) {
      try {
        const data = await res.json();
        let error_label = "";
        switch (res.status) {
          case 400:
            error_label = "User Error: ";
            break;
          case 500:
            error_label = "Server Error: ";
            break;
          default:
            error_label = "Error: ";
            break;
        }
        console.log(error_label + (data.error || 'Failed to upload file'));

        setError(error_label + (data.error || 'Failed to upload file'));

      } catch (e) {
        setError('Failed to upload file: ' + e);
      }
      // console.error(res);
      return false;
    }
    const data = await res.json();
    return data.success;
  }

  const handleDiscard = () => {
    if (originalData) {
      setProfileData(originalData);
      setChangedFields(new Set());
    }
  };

  const hasChanges = changedFields.size > 0;

  return (
    <div className="pb-5">
      <DashboardSectionTitle className="">Profile {isFetching && <span className="text-sm text-gray-500">Loading...</span>}</DashboardSectionTitle>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 h-full">

          <ProfileInputBox className="flex-1 h-full">
            <h2 className="font-[Krona_One]">Informasi Pribadi</h2>
            <ProfileInput
              label="Nama Lengkap"
              placeholder="John Doe"
              required={true}
              value={profileData?.full_name || ""}
              onChange={e => setProfileData(prev => ({ ...prev!, full_name: e.target.value }))}
            />
            <ProfileInput
              label="Tanggal Lahir"
              type="date"
              value={profileData?.tanggal_lahir?.toISOString().split('T')[0] || ""}
              onChange={e => setProfileData(prev => ({ ...prev!, tanggal_lahir: new Date(e.target.value) }))}
            />
            <ProfileInput
              label="Nomor Whatsapp"
              value={profileData?.no_wa || ""}
              onChange={e => setProfileData(prev => ({ ...prev!, no_wa: e.target.value }))}
            />
            <ProfileInput
              label="Discord ID"
              value={profileData?.discord_id || ""}
              onChange={e => setProfileData(prev => ({ ...prev!, discord_id: e.target.value }))}
            />
            <div className="mt-3">
              <label className="font-[Krona_One] text-sm" htmlFor="">Alamat</label>
              <textarea
                className="block w-full border resize-none mt-1 rounded-2xl h-24 p-3"
                name=""
                id=""
                style={{
                  border: "1px solid rgba(217,217,217,.5)"
                }}
                value={profileData?.alamat || ""}
                onChange={e => setProfileData(prev => ({ ...prev!, alamat: e.target.value }))}
              ></textarea>
            </div>
          </ProfileInputBox>
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <ProfileInputBox>
              <ProfileInput placeholder="user@gmail.com" value={user?.email || ""} label="E-mail" type="email" disabled />
            </ProfileInputBox>
          </div>
          <div className="mt-5">
            <ProfileInputBox>
              <ProfileInput label="Institusi" placeholder="Nama Institusi" value={user?.institution || ""} disabled required={true} />
              <ProfileInput
                label="Jurusan"
                value={profileData?.jurusan || ""}
                onChange={e => setProfileData(prev => ({ ...prev!, jurusan: e.target.value }))}
              />
              <ProfileInput
                label="Nomor Induk Mahasiswa"
                value={profileData?.NIM || ""}
                onChange={e => setProfileData(prev => ({ ...prev!, NIM: e.target.value }))}
              />
              {
                participantRequirements.map((requirement) => (
                  <div key={requirement.participant_requirement_id}>
                    <ProfileInput key={requirement.participant_requirement_id} label={`BERKAS ADMINISTRASI (MAX 2MB) (ktm, twibbon, follow ig, PDF only)`} type="file" accept=".pdf" onChange={e => setFile(e.target.files?.[0])} />
                    {requirement.participant_submission.file_path !== "" && (
                      <GradientButton className="w-full" href={`${baseUrl}/uploads/${requirement.participant_submission.file_path}`} target="_blank">
                        Lihat berkas
                      </GradientButton>
                    )}
                  </div>
                ))
              }
            </ProfileInputBox>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {hasChanges && (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            Apakah anda ingin mengubah: {Array.from(changedFields).join(', ')}?
          </p>
        </div>
      )}

      <div className="mt-5 flex gap-5 justify-end">
        <PrimaryButton
          onClick={handleDiscard}
          disabled={!hasChanges}
        >
          Discard
        </PrimaryButton>
        <SaveButton
          className={hasChanges ? "bg-green-500" : "bg-gray-300"}
          onClick={handleSave}
          disabled={!hasChanges || isLoading}
        >
          {isLoading ? 'Saving...' : 'Save'}
        </SaveButton>
      </div>
    </div>
  )
}
