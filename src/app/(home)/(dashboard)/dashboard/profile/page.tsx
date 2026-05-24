"use client"
import { DashboardSectionTitle } from "@/components/elements/Typography"
import { DashboardGradientBox, ProfileInputBox } from "@/components/fragments/Box"
import { ProfileInput } from "@/components/elements/Input"
import { PrimaryButton, GradientButton } from "@/components/elements/Button"
import { useUser } from "@/hooks/context/dashboardContext"
import { useEffect, useState } from "react"
import { baseUrl } from "@/lib/base_url";
import * as Sentry from "@sentry/nextjs";
interface UserProfile {
  full_name: string;
  email: string;
  tanggal_lahir?: Date;
  no_wa: string;
  discord_id: string;
  alamat: string;
  institution: string;
  jurusan: string;
  NIM: string;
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
  const { user } = useUser();
  const [profileData, setProfileData] = useState<UserProfile>({
    full_name: user?.full_name || "",
    email: user?.email || "",
    institution: user?.institution || "",
    no_wa: user?.no_wa || "",
    discord_id: user?.discord_id || "",
    alamat: (user as any).alamat || "",
    jurusan: user?.jurusan || "",
    NIM: (user as any).NIM || "",
    tanggal_lahir: user?.tanggal_lahir ? new Date(user.tanggal_lahir) : undefined,
  });
  const [participantRequirements, setParticipantRequirements] = useState<ParticipantRequirement[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  // Update profileData when user data is available
  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.full_name || "",
        email: user.email || "",
        institution: user.institution || "",
        no_wa: user.no_wa || "",
        discord_id: user.discord_id || "",
        alamat: (user as any).alamat || "",
        jurusan: user.jurusan || "",
        NIM: (user as any).NIM || "",
        tanggal_lahir: user.tanggal_lahir ? new Date(user.tanggal_lahir) : undefined,
      });
    }

    const fetchParticipantRequirements = async () => {
      if (!user) {
        return; // Don't fetch if user is not available
      }

      setIsFetching(true);
      try {
        const response = await fetch(`${baseUrl}/api/participant-requirements`, {
          credentials: 'include'
        });

        if (!response.ok) {
          console.error('Profile page - Requirements fetch failed:', response.status);
          setIsFetching(false);
          setError('Server Error: Failed to fetch participant requirements');
          Sentry.captureMessage(`Profile page - Requirements fetch failed: ${response.status}`, 'error')
          return;
        }

        const data = await response.json();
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
          console.error('Profile page - Submissions fetch failed:', submissions.status);
          setIsFetching(false);
          setError(`Server Error: Failed to fetch participant submissions ${submissions.status}`);
          Sentry.captureMessage(`Profile page - Submissions fetch failed: ${submissions.status}`, 'error')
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
        setError(""); // Clear any previous errors
      } catch (error) {
        setError('Network error: Failed to fetch data');
      } finally {
        setIsFetching(false);
      }
    };

    fetchParticipantRequirements();
  }, [user]);

  return (
    <div>
      <DashboardSectionTitle className="">Profile {isFetching ? "Loading..." : ""}</DashboardSectionTitle>
      {error && <div className="text-red-500">{error}</div>}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 h-full">

          <ProfileInputBox className="flex-1 h-full">
            <h2 className="font-[Krona_One]">Informasi Pribadi</h2>
            <ProfileInput
              label="Nama Lengkap"
              placeholder="John Doe"
              required={true}
              disabled
              value={profileData.full_name}
            />
            <ProfileInput
              label="Tanggal Lahir"
              type="date"
              value={profileData.tanggal_lahir?.toISOString().split('T')[0] || ""}
              disabled
            />
            <ProfileInput
              label="Nomor Whatsapp"
              value={profileData.no_wa}
              onChange={e => setProfileData(prev => ({ ...prev, no_wa: e.target.value }))}
              disabled
            />
            <ProfileInput
              label="Discord ID"
              value={profileData.discord_id}
              onChange={e => setProfileData(prev => ({ ...prev, discord_id: e.target.value }))}
              disabled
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
                value={profileData.alamat}
                onChange={e => setProfileData(prev => ({ ...prev, alamat: e.target.value }))}
                disabled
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
                value={profileData.jurusan}
                disabled
              />
              <ProfileInput
                label="Nomor Induk Mahasiswa"
                value={profileData.NIM}
                disabled
              />
              {
                participantRequirements.map((requirement) => (
                  <div key={requirement.participant_requirement_id}>
                    {requirement.participant_submission.file_path !== "" ? (
                      <GradientButton className="w-full" href={`${requirement.participant_submission.file_path}`} target="_blank">
                        Lihat {requirement.requirement_name}
                      </GradientButton>
                    ) : (
                      <div className="rounded-md mt-2 px-5 py-3 w-full flex justify-center items-center font-[Krona_One] bg-gray-300 text-gray-600 cursor-not-allowed select-none opacity-70">
                        Belum mengumpulkan berkas
                      </div>
                    )}
                  </div>
                ))
              }
            </ProfileInputBox>
          </div>
        </div>
      </div>



      <div className="mt-5 flex gap-5 justify-end">

        <GradientButton
          className={"bg-green-500"}
          href="/dashboard/profile/update"

        >
          Update
        </GradientButton>
      </div>
    </div>
  )
}
