import UpdatePasswordForm from "@/components/admin/UpdatePasswordForm";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Update Password</h1>
      <UpdatePasswordForm />
    </div>
  );
}
