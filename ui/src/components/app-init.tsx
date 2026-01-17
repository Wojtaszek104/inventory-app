import { useRunOnce } from "@/hooks/use-run-once";
import { useSession } from "@/hooks/use-session";

export function AppInit() {
  const { initSession, session } = useSession();

  useRunOnce(initSession);

  // if (session) {
  // return <AuthorizedAppInit />;
  // }

  return null;
}
