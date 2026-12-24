import { Download, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { getCvDocument, getNavigationItems } from "@/lib/supabase-portfolio";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const [cv, navItems] = await Promise.all([getCvDocument(), getNavigationItems()]);

  return (
    <ThemeProvider>
      <main className="min-h-screen bg-bg text-fg">
        <Navbar navItems={navItems} />
        <div className="section-shell py-12 sm:py-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">Curriculum Vitae</span>
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl leading-none sm:text-7xl">My CV</h1>
              <p className="mt-5 text-muted">A current overview of my experience, systems work, and technical coordination background.</p>
              {cv?.updatedAt ? <p className="mt-3 text-sm text-muted">Last updated {new Date(cv.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p> : null}
            </div>
            {cv ? <a href="/api/cv/download" download className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-accent dark:bg-white dark:text-ink"><Download size={16} /> Download CV</a> : null}
          </div>
          <div className="mt-10 overflow-hidden rounded-xl border border-line bg-card shadow-soft">
            {cv ? <iframe title="CV preview" src={`${cv.url}#view=FitH`} className="h-[75vh] min-h-[620px] w-full" /> : <div className="flex min-h-[400px] items-center justify-center p-8 text-center text-muted">The CV is not available yet.</div>}
          </div>
          {cv ? <p className="mt-4 text-sm text-muted">Having trouble viewing the preview? <a href={cv.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent hover:text-fg">Open the PDF <ExternalLink size={14} /></a></p> : null}
          <Link href="/#contact" className="mt-8 inline-flex text-sm font-semibold text-accent hover:text-fg">Back to portfolio contact</Link>
        </div>
        <Footer />
      </main>
    </ThemeProvider>
  );
}
