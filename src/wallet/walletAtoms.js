import { atom } from "jotai";

// Wallet connection state, shared across the app (Navbar, any page that
// wants to show/react to the connected account). Kept as small primitive
// atoms rather than one object atom so components can subscribe to just
// the piece they need.
export const walletAddressAtom = atom(null); // string | null
export const walletChainIdAtom = atom(null); // string (hex chainId) | null
export const walletConnectingAtom = atom(false);
export const walletErrorAtom = atom(null); // string | null
