import {NextResponse} from "next/server";
import {isDriverRegistrationEnabled,isDriverRegistrationPreview} from "@/src/lib/driver-registration-gate";
export const dynamic="force-dynamic";
export async function GET(){return NextResponse.json({registrationEnabled:await isDriverRegistrationEnabled(),designPreviewEnabled:process.env.NEXT_PUBLIC_SUPABASE_URL==="https://ozphvosiqbzvkthlppkd.supabase.co"&&isDriverRegistrationPreview()},{headers:{"Cache-Control":"no-store"}});}
