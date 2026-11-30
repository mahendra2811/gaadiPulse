import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { StartupLoader } from "@/src/components/ui/StartupLoader";
import { hasSeenFirstRunIntro } from "@/src/features/auth/firstRun";
import { useSession } from "@/src/features/auth/session";

export default function Index() {
  const auth = useSession();
  const [introSeen, setIntroSeen] = useState<boolean | null>(null);

  useEffect(() => {
    if (auth.loading || auth.session || auth.development) return;
    let active = true;
    void hasSeenFirstRunIntro()
      .then((seen) => {
        if (active) setIntroSeen(seen);
      })
      .catch(() => {
        if (active) setIntroSeen(false);
      });
    return () => {
      active = false;
    };
  }, [auth.loading, auth.session, auth.development]);

  if (auth.session || auth.development) return <Redirect href="/(tabs)" />;
  if (auth.loading || introSeen === null) return <StartupLoader />;
  return <Redirect href={introSeen ? "/auth/login" : "/auth/welcome"} />;
}
