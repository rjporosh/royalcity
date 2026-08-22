import { useAtom } from "jotai";
import { useCallback, useEffect } from "react";
import {
  walletAddressAtom,
  walletChainIdAtom,
  walletConnectingAtom,
  walletErrorAtom,
} from "./walletAtoms";

/**
 * Talks directly to the injected MetaMask provider (window.ethereum, the
 * EIP-1193 standard every browser wallet implements) rather than pulling in
 * ethers.js/web3.js on the frontend. For "connect wallet, show address,
 * react to account/network changes" that raw API is all we need, and it
 * avoids the Node-core polyfills (buffer/stream/crypto) that libraries like
 * ethers historically require in a browser bundle — Vite doesn't provide
 * those automatically the way older webpack/CRA setups did.
 */
export function useMetaMask() {
  const [address, setAddress] = useAtom(walletAddressAtom);
  const [chainId, setChainId] = useAtom(walletChainIdAtom);
  const [connecting, setConnecting] = useAtom(walletConnectingAtom);
  const [error, setError] = useAtom(walletErrorAtom);

  const isInstalled = typeof window !== "undefined" && Boolean(window.ethereum);

  const connect = useCallback(async () => {
    if (!isInstalled) {
      setError("MetaMask is not installed.");
      return;
    }
    setError(null);
    setConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const currentChainId = await window.ethereum.request({ method: "eth_chainId" });
      setAddress(accounts[0] ?? null);
      setChainId(currentChainId);
    } catch (err) {
      // 4001 = user rejected the connection request in the MetaMask popup
      if (err?.code === 4001) {
        setError("Connection request was rejected.");
      } else {
        setError(err?.message || "Failed to connect to MetaMask.");
      }
    } finally {
      setConnecting(false);
    }
  }, [isInstalled, setAddress, setChainId, setConnecting, setError]);

  // "Disconnect" here just clears local state — MetaMask has no
  // programmatic disconnect API; the user revokes access from the
  // extension itself.
  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
  }, [setAddress, setChainId]);

  // Pick up an already-connected account on page load (no popup — eth_accounts
  // returns [] if the site hasn't been granted access yet), and keep local
  // state in sync with account/network switches made inside MetaMask.
  useEffect(() => {
    if (!isInstalled) return;

    window.ethereum
      .request({ method: "eth_accounts" })
      .then((accounts) => {
        if (accounts.length > 0) setAddress(accounts[0]);
      })
      .catch(() => {});

    window.ethereum
      .request({ method: "eth_chainId" })
      .then(setChainId)
      .catch(() => {});

    const handleAccountsChanged = (accounts) => {
      setAddress(accounts.length > 0 ? accounts[0] : null);
    };
    const handleChainChanged = (newChainId) => {
      setChainId(newChainId);
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [isInstalled, setAddress, setChainId]);

  return {
    isInstalled,
    address,
    chainId,
    isConnected: Boolean(address),
    connecting,
    error,
    connect,
    disconnect,
  };
}
