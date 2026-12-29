import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";
import { LoginForm } from "@/components/admin/LoginForm";
import { canEdit, passwordIsSet } from "@/lib/auth";
import { readContent } from "@/lib/store";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Editor", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await canEdit())) {
    return (
      <div className="admin admin--locked">
        <div className="locked">
          <h1>Editor locked</h1>
          {passwordIsSet() ? (
            <LoginForm />
          ) : (
            <p>
              No password is set yet. Run <code>npm run set-password</code> in the project folder, then reload this page.
            </p>
          )}
          <a className="btn" href="/">
            Back to the site
          </a>
        </div>
      </div>
    );
  }
  return <AdminApp initial={await readContent()} />;
}
