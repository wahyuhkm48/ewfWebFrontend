import type { DocumentType } from "@/features/shared/documents";
import { userRequest } from "../request";
import type { ProfileData, ProfileForm, UserDocument } from "./types";

export async function fetchProfile(): Promise<ProfileData> {
  return (await userRequest<{ data: ProfileData }>("/me/profile")).data;
}

export async function saveProfile(form: ProfileForm): Promise<ProfileData> {
  const res = await userRequest<{ data: ProfileData }>("/me/profile", {
    method: "PUT",
    body: JSON.stringify(toPayload(form)),
  });
  return res.data;
}

export async function uploadDocument(type: DocumentType, file: File): Promise<UserDocument> {
  const body = new FormData();
  body.append("type", type);
  body.append("file", file);

  return (await userRequest<{ data: UserDocument }>("/me/documents", { method: "POST", body })).data;
}

export function deleteDocument(id: number) {
  return userRequest<unknown>(`/me/documents/${id}`, { method: "DELETE" });
}

export async function getMyDocumentUrl(id: number): Promise<string> {
  return (await userRequest<{ data: { url: string } }>(`/me/documents/${id}/link`)).data.url;
}

export function toForm(d: ProfileData): ProfileForm {
  const p = d.profile;

  return {
    name: d.name,
    phone: p.phone ?? "",
    birth_date: p.birth_date ?? "",
    city: p.city ?? "",
    address: p.address ?? "",
    education_level: p.education_level ?? "",
    institution: p.institution ?? "",
    major: p.major ?? "",
    graduation_year: p.graduation_year ? String(p.graduation_year) : "",
    linkedin_url: p.linkedin_url ?? "",
    about: p.about ?? "",
    experiences: p.experiences.map((x) => ({
      company: x.company,
      position: x.position,
      start: x.start,
      end: x.end ?? "",
      description: x.description ?? "",
    })),
  };
}

function toPayload(f: ProfileForm) {
  return {
    ...f,
    name: f.name.trim(),
    graduation_year: f.graduation_year ? Number(f.graduation_year) : null,
    // Baris pengalaman yang dibiarkan kosong tidak ikut dikirim
    experiences: f.experiences
      .filter((x) => x.company.trim() || x.position.trim())
      .map((x) => ({
        ...x,
        company: x.company.trim(),
        position: x.position.trim(),
        end: x.end || null,
        description: x.description.trim() || null,
      })),
  };
}