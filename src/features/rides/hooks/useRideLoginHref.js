import { useSearchParams } from "next/navigation";
import { buildLoginHref, RIDE_ROUTES } from "../utils/rideLinks";

export function useRideLoginHref(pathname) {
  const params = useSearchParams();
  if (pathname !== RIDE_ROUTES.home && !pathname?.startsWith(RIDE_ROUTES.home + "/")) {
    return RIDE_ROUTES.login;
  }
  const query = params.toString();
  return buildLoginHref(query ? pathname + "?" + query : pathname);
}
