import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useToast } from "../../store/ToastContext";
import { useAuth } from "../../hooks/useAuth";
import type { ProfileResponse } from "../../types";

export function ProfilePage() {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [editingProfile, setEditingProfile] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;

    setLoadingProfile(true);

    api
      .get<ProfileResponse>("/api/v1/users/me")
      .then(({ data }) => {
        if (!cancelled) {
          setProfile(data);
          setFirstName(data.firstName ?? "");
          setLastName(data.lastName ?? "");
          setPhone(data.phone ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfileError("Could not load your profile");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const fullName =
    [profile?.firstName, profile?.lastName]
      .filter(Boolean)
      .join(" ") || "Your Profile";

  const formatDate = (value: string | undefined) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();

    setProfileError(null);

    if (firstName.trim().length < 2 || firstName.trim().length > 50) {
      setProfileError("First name must be between 2 and 50 characters");
      return;
    }

    if (lastName.trim().length < 2 || lastName.trim().length > 50) {
      setProfileError("Last name must be between 2 and 50 characters");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setProfileError("Phone number must be exactly 10 digits");
      return;
    }

    setSavingProfile(true);

    try {
      const { data } = await api.put<ProfileResponse>(
        "/api/v1/users/me",
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
        }
      );

      setProfile(data);
      setFirstName(data.firstName ?? "");
      setLastName(data.lastName ?? "");
      setPhone(data.phone ?? "");

      setEditingProfile(false);

      showToast("Profile updated successfully", "success");
    } catch (err: any) {
      setProfileError(
        err?.response?.data?.error ??
          "Could not update your profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setFirstName(profile?.firstName ?? "");
    setLastName(profile?.lastName ?? "");
    setPhone(profile?.phone ?? "");
    setProfileError(null);
    setEditingProfile(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setPasswordError(null);
    setSubmitting(true);

    try {
      await api.post("/api/v1/auth/change-password", {
        currentPassword,
        newPassword,
      });

      showToast("Password updated", "success");

      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      setPasswordError(
        err?.response?.data?.error ??
          "Could not change your password"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProfile) {
    return (
      <div>
        <h1 className="font-display text-3xl mb-6">
          Profile
        </h1>

        <div className="border border-line bg-surface p-8">
          <p className="text-[13px] text-muted">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        <h1 className="font-display text-3xl mb-6">
          Profile
        </h1>

        <div className="border border-line bg-surface p-8">
          <p className="text-[13px] text-red-700">
            {profileError ?? "Could not load your profile"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Profile header */}
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">
          My account
        </p>

        <h1 className="font-display text-4xl mb-2">
          {fullName}
        </h1>

        <p className="text-[14px] text-muted">
          {profile.email ?? profile.phone ?? "Account"}
        </p>
      </div>

      {/* Account information */}
      <div className="border border-line bg-surface mb-8">
        <div className="px-6 py-5 border-b border-line flex items-center justify-between gap-4">
          <h2 className="font-display text-xl">
            Account information
          </h2>

          {!editingProfile && (
            <button
              type="button"
              onClick={() => {
                setFirstName(profile.firstName ?? "");
                setLastName(profile.lastName ?? "");
                setPhone(profile.phone ?? "");
                setProfileError(null);
                setEditingProfile(true);
              }}
              className="border border-line px-4 py-2 text-[11px] uppercase tracking-wide hover:bg-ink hover:text-surface transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* First name */}
          <div className="px-6 py-5 border-b border-line sm:border-r">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              First name
            </p>

            {editingProfile ? (
              <input
                required
                minLength={2}
                maxLength={50}
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full border border-line px-3 py-2 bg-surface text-[14px]"
              />
            ) : (
              <p className="text-[14px]">
                {profile.firstName || "Not added"}
              </p>
            )}
          </div>

          {/* Last name */}
          <div className="px-6 py-5 border-b border-line">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              Last name
            </p>

            {editingProfile ? (
              <input
                required
                minLength={2}
                maxLength={50}
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full border border-line px-3 py-2 bg-surface text-[14px]"
              />
            ) : (
              <p className="text-[14px]">
                {profile.lastName || "Not added"}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="px-6 py-5 border-b border-line sm:border-r">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              Email
            </p>

            <p className="text-[14px] break-all">
              {profile.email || "Not added"}
            </p>

            {editingProfile && (
              <p className="text-[11px] text-muted mt-2">
                Email cannot be changed here.
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="px-6 py-5 border-b border-line">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              Phone
            </p>

            {editingProfile ? (
              <input
                required
                minLength={10}
                maxLength={10}
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, ""))
                }
                className="w-full border border-line px-3 py-2 bg-surface text-[14px]"
              />
            ) : (
              <p className="text-[14px]">
                {profile.phone || "Not added"}
              </p>
            )}
          </div>

          {/* Account status */}
          <div className="px-6 py-5 sm:border-r">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              Account status
            </p>

            <p className="text-[14px]">
              {profile.enabled ? "Active" : "Disabled"}
            </p>
          </div>

          {/* Member since */}
          <div className="px-6 py-5">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-2">
              Member since
            </p>

            <p className="text-[14px]">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>

        {/* Profile actions */}
        {editingProfile && (
          <form
            onSubmit={handleProfileSave}
            className="px-6 py-5 border-t border-line"
          >
            {profileError && (
              <p className="text-[13px] text-red-700 mb-4">
                {profileError}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="bg-ink text-surface px-6 py-3 text-[11px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                disabled={savingProfile}
                onClick={handleCancelEdit}
                className="border border-line px-6 py-3 text-[11px] uppercase tracking-wide hover:bg-surface transition-colors disabled:opacity-40"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Account security */}
      <div className="border border-line bg-surface mb-8">
        <div className="px-6 py-5 border-b border-line">
          <h2 className="font-display text-xl">
            Account security
          </h2>
        </div>

        <div className="px-6 py-5">
          {/* Email verification */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px]">
                Email verification
              </p>

              <p className="text-[12px] text-muted mt-1">
                Your email verification status
              </p>
            </div>

            <span className="text-[11px] uppercase tracking-wide">
              {profile.emailVerified
                ? "Verified"
                : "Not verified"}
            </span>
          </div>

          {/* Google Sign-In */}
          <div className="border-t border-line mt-5 pt-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px]">
                Google Sign-In
              </p>

              <p className="text-[12px] text-muted mt-1">
                Google authentication linked to this account
              </p>
            </div>

            <span className="text-[11px] uppercase tracking-wide">
              {profile.googleLinked
                ? "Linked"
                : "Not linked"}
            </span>
          </div>

          {/* Account role */}
          <div className="border-t border-line mt-5 pt-5">
            <p className="text-[11px] uppercase tracking-wide text-muted mb-1">
              Account role
            </p>

            <p className="text-[14px]">
              {profile.role}
            </p>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div>
        <h2 className="font-display text-2xl mb-4">
          Change password
        </h2>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 max-w-lg"
        >
          <input
            required
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) =>
              setCurrentPassword(e.target.value)
            }
            className="border border-line px-4 py-3 bg-surface text-[14px]"
          />

          <input
            required
            type="password"
            minLength={10}
            placeholder="New password (min 10 characters)"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
            className="border border-line px-4 py-3 bg-surface text-[14px]"
          />

          {passwordError && (
            <p className="text-[13px] text-red-700">
              {passwordError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="self-start bg-ink text-surface px-6 py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
          >
            {submitting
              ? "Updating..."
              : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}