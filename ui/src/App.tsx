import "./App.css";
import { Outlet } from "react-router-dom";
import { Layout } from "./layouts/layout";
import { AppInit } from "./components/app-init";
import { useSession } from "./hooks/use-session";
import { LoaderCircle } from "lucide-react";

export default function App() {
  const { session } = useSession();

  return (
    <Layout>
      <AppInit />
      {session?.isSessionLoaded ? (
        <Outlet />
      ) : (
        <LoaderCircle className="animate-spin w-8 h-8 absolute top-[calc(50%_-_1rem)] left-[calc(50%_-_1rem)]" />
      )}
    </Layout>
  );
}
