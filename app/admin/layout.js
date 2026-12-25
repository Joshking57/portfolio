import "./admin.css";

export const metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Admin Dashboard",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return children;
}
