import { useCallback, useEffect, useState } from "react";
import { authApi } from "../../api/auth.ts";
import { accountModulesApi, type ClientModule } from "../../api/client-modules.ts";
import { errorMessage } from "../../api/http.ts";
import { useAuth } from "../../auth/auth-context.ts";

/** The client's modules, and a way to install or remove one that also updates the sidebar. */
export function useClientModules() {
  const { setSessionUser } = useAuth();
  const [modules, setModules] = useState<ClientModule[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    accountModulesApi
      .list()
      .then((list) => !cancelled && setModules(list))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, []);

  /** True when it worked; otherwise `error` says why. */
  const setInstalled = useCallback(
    async (key: string, installed: boolean): Promise<boolean> => {
      setBusyKey(key);
      setError(null);
      try {
        setModules(await accountModulesApi.setInstalled(key, installed));
        // The sidebar follows the session user.
        setSessionUser((await authApi.me()).user);
        return true;
      } catch (err) {
        setError(errorMessage(err));
        return false;
      } finally {
        setBusyKey(null);
      }
    },
    [setSessionUser],
  );

  return { modules, error, busyKey, setInstalled };
}
