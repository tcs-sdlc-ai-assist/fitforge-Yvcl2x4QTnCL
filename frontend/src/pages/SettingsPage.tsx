import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, Alert } from "@/components/ui";

/* ------------------------------------------------------------------ */
/*  SVG Icons                                                          */
/* ------------------------------------------------------------------ */

const UserIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const CogIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.573-1.066z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const InfoIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const ShieldIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Role badge lookup                                                  */
/* ------------------------------------------------------------------ */

const roleBadgeStyles: Record<string, string> = {
  user: "bg-primary-100 text-primary-700",
  coach: "bg-secondary-100 text-secondary-700",
};

/* ------------------------------------------------------------------ */
/*  SettingsPage                                                       */
/* ------------------------------------------------------------------ */

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [emailNotifications, setEmailNotifications] = useState<boolean>(true);
  const [pushNotifications, setPushNotifications] = useState<boolean>(false);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Settings</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage your profile and preferences
        </p>
      </div>

      {/* ---- Profile Section ---- */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-primary-600">
            <UserIcon />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">Profile</h2>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <label className="text-sm font-medium text-neutral-600">Name</label>
            <span className="text-sm text-neutral-900">{user?.name ?? "—"}</span>
          </div>

          <hr className="border-neutral-100" />

          {/* Email */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <label className="text-sm font-medium text-neutral-600">Email</label>
            <span className="text-sm text-neutral-900">{user?.email ?? "—"}</span>
          </div>

          <hr className="border-neutral-100" />

          {/* Role */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <label className="text-sm font-medium text-neutral-600">Role</label>
            <span
              className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium capitalize ${
                roleBadgeStyles[user?.role ?? "user"]
              }`}
              role="status"
            >
              {user?.role ?? "user"}
            </span>
          </div>
        </div>
      </Card>

      {/* ---- Preferences Section ---- */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-primary-600">
            <CogIcon />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">Preferences</h2>
        </div>

        <div className="space-y-5">
          {/* Theme toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900">Theme</p>
              <p className="text-xs text-neutral-500">
                Choose between light and dark mode
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={theme === "dark"}
              aria-label="Toggle dark mode"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                theme === "dark" ? "bg-primary-600" : "bg-neutral-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-card transition-transform duration-200 ${
                  theme === "dark" ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <hr className="border-neutral-100" />

          {/* Email notifications */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900">
                Email Notifications
              </p>
              <p className="text-xs text-neutral-500">
                Receive workout reminders and progress updates via email
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={emailNotifications}
              aria-label="Toggle email notifications"
              onClick={() => setEmailNotifications(!emailNotifications)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                emailNotifications ? "bg-primary-600" : "bg-neutral-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-card transition-transform duration-200 ${
                  emailNotifications ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <hr className="border-neutral-100" />

          {/* Push notifications */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900">
                Push Notifications
              </p>
              <p className="text-xs text-neutral-500">
                Get real-time alerts for coaching updates and milestones
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={pushNotifications}
              aria-label="Toggle push notifications"
              onClick={() => setPushNotifications(!pushNotifications)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                pushNotifications ? "bg-primary-600" : "bg-neutral-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-card transition-transform duration-200 ${
                  pushNotifications ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* ---- Disclaimer Section ---- */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-warning">
            <ShieldIcon />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">Disclaimer</h2>
        </div>

        <Alert variant="warning">
          FitForge is for informational purposes only. The content provided
          through this application does not constitute medical advice, diagnosis,
          or treatment. Always consult a qualified healthcare professional before
          starting any fitness or nutrition program.
        </Alert>
      </Card>

      {/* ---- About Section ---- */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-primary-600">
            <InfoIcon />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">About</h2>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="text-sm font-medium text-neutral-600">
              App Version
            </span>
            <span className="text-sm text-neutral-900">1.0.0</span>
          </div>

          <hr className="border-neutral-100" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="text-sm font-medium text-neutral-600">Frontend</span>
            <span className="text-sm text-neutral-900">
              React 18 · TypeScript · Vite · Tailwind CSS
            </span>
          </div>

          <hr className="border-neutral-100" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="text-sm font-medium text-neutral-600">Backend</span>
            <span className="text-sm text-neutral-900">
              Node.js · Express · MongoDB
            </span>
          </div>

          <hr className="border-neutral-100" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="text-sm font-medium text-neutral-600">License</span>
            <span className="text-sm text-neutral-900">
              Private &amp; Proprietary
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
