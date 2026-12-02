import Link from "next/link";
import { cacheLife } from "next/cache";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  BarChart3,
  Check,
  Globe2,
  Link2,
  MousePointer2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";

async function getCopyrightYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function AuthShell({ children }: { children: ReactNode }) {
  const copyrightYear = await getCopyrightYear();
  return (
    <main className="relative flex min-h-svh flex-col justify-center bg-[#f3f4f6] px-4 py-5 text-[#1b2130] md:px-6 md:py-7 xl:px-10 xl:pt-11 xl:pb-6 dark:bg-[#0c1019] dark:text-[#e8edf6]">
      <div className="absolute top-7 right-7 z-20 md:top-10 md:right-10 xl:top-6 xl:right-6">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid min-h-[calc(100svh-82px)] w-full max-w-[480px] grid-cols-1 rounded-[26px] border border-[#e8eaf0] bg-white shadow-[0_12px_60px_#1b213005] md:my-auto md:min-h-[740px] md:max-w-[1200px] md:grid-cols-2 md:rounded-[32px] md:p-3 dark:border-[#2a3547] dark:bg-card">
        <aside className="relative hidden flex-col overflow-hidden rounded-[23px] bg-[#f3f5f8] px-6 pt-8 pb-7 md:flex xl:px-[38px] [&_h1]:mt-[19px] [&_h1]:text-[57px] [&_h1]:leading-[1.07] [&_h1]:font-semibold [&_h1]:tracking-[-3.8px] xl:[&_h1]:text-[67px] [&_h1_span]:text-[#0866ff] dark:bg-[#101722] dark:[&_h1_span]:text-[#6ea8ff]">
          <Link href="/login" className="inline-flex items-center gap-[9px] self-start text-[28px] font-bold tracking-[-1.5px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600" aria-label="Shortly home">
            <span className="inline-flex size-[38px] items-center justify-center rounded-[13px] bg-[#0866ff] text-white">
              <Link2 size={23} strokeWidth={2.5} />
            </span>
            shortly<span className="-ml-[9px] text-[#0866ff] dark:text-[#6ea8ff]">.</span>
          </Link>
          <div className="mt-[54px]">
            <span className="inline-flex items-center gap-[7px] text-[13px] font-medium text-[#59667c] [&_svg]:text-[#0866ff] dark:text-[#a1aec2] dark:[&_svg]:text-[#6ea8ff]">
              <Sparkles size={15} /> A little link. A lot of possibility.
            </span>
            <h1>
              Less link.
              <br />
              More <span>impact.</span>
            </h1>
            <p className="mt-5 text-[15px] leading-[1.8] text-[#697386] dark:text-[#a1aec2]">
              Give your big ideas a shorter address.
              <br />
              Create, share, and see where your links go.
            </p>
            <div
              className="relative mt-[18px] h-[276px]"
              aria-label="Preview of a shortened link and its analytics"
            >
              <div className="absolute rounded-[50%] border border-[#e0e6f0] top-9 left-[5px] h-[220px] w-[330px] -rotate-[27deg] xl:left-[45px] dark:border-[#27354b]" />
              <div className="absolute rounded-[50%] border border-[#e0e6f0] top-[9px] left-[15px] h-[255px] w-[280px] rotate-[31deg] xl:left-[68px] dark:border-[#27354b]" />
              <div className="absolute text-2xl font-light text-[#7a9cda] top-[25px] right-12 dark:text-[#638bcc]">+</div>
              <div className="absolute text-2xl font-light text-[#7a9cda] bottom-[38px] left-[22px] text-[19px] dark:text-[#638bcc]">+</div>
              <div className="absolute top-[17px] left-[45px] grid size-[104px] -rotate-12 place-items-center rounded-[31px] border-[6px] border-white bg-[#0866ff] text-white shadow-[0_12px_24px_#0866ff22] dark:border-card">
                <Link2 size={66} strokeWidth={2.4} />
              </div>
              <div className="absolute top-[88px] -right-1 left-[35px] flex -rotate-4 items-center gap-3 rounded-[19px] border border-[#f0f2f5] bg-white px-[15px] py-[17px] shadow-[0_12px_30px_#233b6910] xl:right-0.5 xl:left-[85px] dark:border-[#2a3547] dark:bg-card">
                <div className="grid size-[43px] shrink-0 place-items-center rounded-[13px] bg-[#eef4ff] text-[#0866ff] dark:bg-[#1c3050] dark:text-[#6ea8ff]">
                  <Globe2 size={22} />
                </div>
                <div className="flex flex-col gap-1.5 [&_span]:text-xs [&_span]:text-[#7c8494] [&_strong]:text-sm [&_strong]:font-medium [&_strong]:whitespace-nowrap [&_strong]:text-[#0866ff] dark:[&_span]:text-[#a1aec2] dark:[&_strong]:text-[#6ea8ff]">
                  <span>Your next big idea</span>
                  <strong>shortly.link / big-ideas</strong>
                </div>
                <span className="ml-auto grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f6ef] text-[#26915c] dark:bg-[#12382b] dark:text-[#69d69c]">
                  <Check size={16} />
                </span>
              </div>
              <div className="absolute top-44 right-2 left-2 flex rotate-3 items-center gap-2.5 rounded-[18px] border border-[#edf0f5] bg-white p-4 shadow-[0_12px_24px_#233b6908] xl:right-[30px] xl:left-[34px] [&_strong]:block [&_strong]:text-sm [&_strong]:font-medium dark:border-[#2a3547] dark:bg-card">
                <span className="grid size-[33px] shrink-0 place-items-center rounded-full bg-[#eef4ff] text-[#0866ff] dark:bg-[#1c3050] dark:text-[#6ea8ff]">
                  <MousePointer2 size={17} />
                </span>
                <div>
                  <span className="mb-1 block text-[11px] text-[#7a8495] dark:text-[#a1aec2]">Every click, a connection</span>
                  <strong>Make yours count.</strong>
                </div>
                <div className="ml-auto flex h-[46px] items-end gap-[3px] xl:gap-1 [&_i]:block [&_i]:max-h-[46px] [&_i]:w-1 xl:[&_i]:w-[5px] [&_i]:rounded [&_i]:bg-[#0866ff] [&_i:nth-child(-n+4)]:bg-[#aecaff] dark:[&_i:nth-child(-n+4)]:bg-[#345a91]" aria-hidden="true">
                  {[12, 21, 17, 31, 26, 42, 37, 50].map((height, index) => (
                    <i key={index} style={{ height }} />
                  ))}
                </div>
              </div>
              <span className="absolute bottom-0 left-[60px] flex items-center gap-1.5 text-[11px] text-[#737f93] xl:left-32 dark:text-[#a1aec2]">
                <BarChart3 size={14} /> Small links. Clear insights.
              </span>
            </div>
          </div>
          <div className="mt-auto flex items-center gap-2 pt-5 text-xs text-[#737d8e] [&_svg]:text-[#0866ff] dark:text-[#a1aec2] dark:[&_svg]:text-[#6ea8ff]">
            <ShieldCheck size={17} />
            <span>Thoughtfully simple. Built for your next idea.</span>
          </div>
        </aside>
        <section className="relative flex flex-col justify-start px-7 pt-[30px] pb-[74px] md:justify-center md:px-8 md:pt-[45px] md:pb-[65px] xl:px-[55px] xl:pt-[60px] xl:pb-[68px]" aria-label="Your account">
          <div className="mb-10 flex items-center gap-[9px] text-[25px] font-bold tracking-[-1px] md:hidden">
            <span className="inline-flex size-[38px] items-center justify-center rounded-[13px] bg-[#0866ff] text-white">
              <Link2 size={21} />
            </span>
            <span>shortly.</span>
          </div>
          <div className="m-auto w-full max-w-[380px]">{children}</div>
          <p className="absolute right-0 bottom-[25px] left-0 flex items-center justify-center gap-1.5 text-xs text-[#939aa7] dark:text-[#9ba9bc]">
            <ShieldCheck size={14} /> Your links have a home here.
          </p>
        </section>
      </div>
      <footer className="mx-auto mt-[17px] flex w-full max-w-[448px] justify-between gap-3 text-[10px] text-[#9298a3] md:mt-5 md:max-w-[1168px] md:text-xs dark:text-[#9ba9bc]">
        <span>© {copyrightYear} Shortly</span>
        <span>Good things come in short links.</span>
      </footer>
    </main>
  );
}
