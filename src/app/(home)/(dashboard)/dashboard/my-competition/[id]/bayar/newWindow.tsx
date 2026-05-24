"use client";
import { useEffect } from "react";

export default function NewWindon({ url }: { url: string }) {
    useEffect(() => {
        window.open(url, "_blank");
    }, [url]);
}