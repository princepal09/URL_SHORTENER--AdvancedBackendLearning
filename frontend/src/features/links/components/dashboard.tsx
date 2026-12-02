"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { ConfirmationModal } from "@/components/confirmation-modal";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { useDashboard } from "../hooks/use-dashboard";
import { useCopyLink } from "../hooks/use-copy-link";
import type { ShortLink } from "../links.types";
import { DashboardHeading } from "./dashboard-heading";
import { CreateLinkForm } from "./create-link-form";
import { DashboardStats } from "./dashboard-stats";
import { LinksTable } from "./links-table";
import { DashboardInsights } from "./dashboard-insights";
import { EditLinkDialog } from "./edit-link-dialog";
import { AnalyticsDialog } from "./analytics-dialog";
import { PlanUsage } from "@/features/payment/components/plan-usage";
import { UpgradeDialog } from "@/features/payment/components/upgrade-dialog";

// This component arranges the page. Each section owns its presentation.
export function Dashboard() {
  const dashboard = useDashboard();
  const logout = useLogout();
  const { copiedLinkId, copyLink } = useCopyLink();
  const createInput = useRef<HTMLInputElement | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ShortLink | null>(null);
  const [analytics, setAnalytics] = useState<ShortLink | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const limitReached =
    !!dashboard.usage &&
    !dashboard.usage.isPro &&
    dashboard.usage.remaining === 0;

  function focusCreate() {
    if (limitReached) {
      setUpgradeOpen(true);
      return;
    }
    createInput.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    createInput.current?.focus({ preventScroll: true });
  }

  return (
    <div className="min-h-svh w-full min-w-0 bg-[#f5f6f8] text-foreground dark:bg-background">
      <Sidebar
        user={dashboard.user}
        onCreate={focusCreate}
        onLogout={logout.requestLogout}
        loggingOut={logout.isLoggingOut}
        onUpgrade={() => setUpgradeOpen(true)}
      />
      <div className="w-full min-w-0 lg:pl-[236px]">
        <Header
          user={dashboard.user}
          onLogout={logout.requestLogout}
          loggingOut={logout.isLoggingOut}
        />
        <main className="mx-auto w-full min-w-0 max-w-[1450px] space-y-6 px-4 py-6 sm:space-y-7 sm:px-8 sm:py-7 xl:px-10 xl:py-9">
          <DashboardHeading onCreate={focusCreate} />
          {!dashboard.error && (
            <PlanUsage
              usage={dashboard.usage}
              loading={dashboard.loading}
              onUpgrade={() => setUpgradeOpen(true)}
            />
          )}
          {dashboard.error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm"
            >
              <p>{dashboard.error}</p>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => void dashboard.refresh()}
              >
                Try again
              </Button>
            </div>
          )}
          <CreateLinkForm
            inputRef={createInput}
            disabled={dashboard.loading || !!dashboard.error}
            onCreated={dashboard.addLink}
            onPendingChange={setCreating}
            onCopy={copyLink}
            limitReached={limitReached}
            onLimitReached={() => {
              setUpgradeOpen(true);
              void dashboard.refresh();
            }}
          />
          <DashboardStats
            links={dashboard.links}
            loading={dashboard.loading}
            hasMore={dashboard.hasMore}
          />
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
            <LinksTable
              links={dashboard.links}
              loading={dashboard.loading}
              loadingMore={dashboard.loadingMore}
              creating={creating}
              error={dashboard.error}
              hasMore={dashboard.hasMore}
              copiedLinkId={copiedLinkId}
              onRefresh={dashboard.refresh}
              onLoadMore={dashboard.loadMore}
              onCreate={focusCreate}
              onCopy={copyLink}
              onEdit={setEditing}
              onAnalytics={setAnalytics}
            />
            <DashboardInsights
              links={dashboard.links}
              loading={dashboard.loading}
            />
          </div>
          <footer className="flex flex-wrap justify-between gap-2 pb-2 text-[11px] text-muted-foreground">
            <span>Shortly · Your links, thoughtfully simple.</span>
            <span>Small links. Big ideas.</span>
          </footer>
        </main>
      </div>
      <ConfirmationModal
        open={logout.confirmationOpen}
        onOpenChange={logout.setConfirmationOpen}
        title="Log out of Shortly?"
        description="You’ll need to log in again to access your workspace. Your links and analytics will stay saved."
        confirmLabel="Log out"
        pendingLabel="Logging out…"
        pending={logout.isLoggingOut}
        error={logout.error}
        onConfirm={logout.confirmLogout}
      />
      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        user={dashboard.user}
        onUpgrade={dashboard.activatePro}
      />
      {editing && (
        <EditLinkDialog
          key={editing.id}
          link={editing}
          onClose={() => setEditing(null)}
          onSave={dashboard.replaceLink}
        />
      )}
      {analytics && (
        <AnalyticsDialog
          key={analytics.id}
          link={analytics}
          onClose={() => setAnalytics(null)}
        />
      )}
    </div>
  );
}
