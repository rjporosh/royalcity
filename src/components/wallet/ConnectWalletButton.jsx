import { useState } from "react";
import { FaWallet } from "react-icons/fa";
import { useMetaMask } from "../../wallet/useMetaMask";
import { chainName } from "../../wallet/chains";

function truncate(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Drop-in replacement for the static "Connect" button that already existed
 * in the Navbar markup. `className` lets the caller reuse the desktop vs.
 * mobile button styles already defined in Navbar.jsx.
 */
function ConnectWalletButton({ className }) {
  const { isInstalled, address, chainId, isConnected, connecting, error, connect, disconnect } =
    useMetaMask();
  const [showMenu, setShowMenu] = useState(false);

  if (!isInstalled) {
    return (
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noreferrer"
        className={className}
        title="MetaMask is not installed"
      >
        Install MetaMask
      </a>
    );
  }

  if (isConnected) {
    return (
      <div className="relative">
        <button
          type="button"
          className={className}
          onClick={() => setShowMenu((v) => !v)}
        >
          <FaWallet className="inline mr-2 -mt-1" />
          {truncate(address)}
        </button>
        {showMenu && (
          <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 shadow-lg rounded-md p-3 z-10 text-sm text-secondary-600">
            <div className="font-medium text-secondary-800 break-all">{address}</div>
            <div className="text-xs text-secondary-500 mt-1">{chainName(chainId)}</div>
            <button
              type="button"
              className="mt-3 text-xs text-red-600 hover:underline"
              onClick={() => {
                disconnect();
                setShowMenu(false);
              }}
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <button type="button" className={className} onClick={connect} disabled={connecting}>
        <FaWallet className="inline mr-2 -mt-1" />
        {connecting ? "Connecting..." : "Connect"}
      </button>
      {error && <div className="text-xs text-red-600 mt-1">{error}</div>}
    </div>
  );
}

export default ConnectWalletButton;
