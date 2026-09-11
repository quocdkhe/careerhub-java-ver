import { Be_Vietnam_Pro, Lora, Montserrat, Roboto } from "next/font/google"

// The four fonts offered by the CV style panel (all with Vietnamese subset).
// Exposed as CSS variables consumed via style.fontFamily.

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700"],
  variable: "--font-cv-roboto",
})

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-be-vietnam",
})

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-lora",
})

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-montserrat",
})

export default function CreateCvLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`${roboto.variable} ${beVietnam.variable} ${lora.variable} ${montserrat.variable}`}
    >
      {children}
    </div>
  )
}
