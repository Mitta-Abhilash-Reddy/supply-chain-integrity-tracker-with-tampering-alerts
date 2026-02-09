import React, { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    if (!window.ethereum) return;
    const eth = window.ethereum;

    const handleAccountsChanged = (accounts) => {
      setAccount(accounts[0] || null);
    };

    eth.on("accountsChanged", handleAccountsChanged);

    return () => {
      eth.removeListener("accountsChanged", handleAccountsChanged);
    };
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not detected");
      return;
    }
    const eth = window.ethereum;
    try {
      const accounts = await eth.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0] || null);
      setProvider(new ethers.BrowserProvider(eth));
    } catch (err) {
      // User rejected the request or MetaMask error
      if (err?.code === 4001 || err?.message?.toLowerCase().includes("rejected")) {
        return; // silent - user chose not to connect
      }
      console.error("Wallet connection error:", err);
      alert(err?.message || "Could not connect wallet");
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
  };

  return (
    <WalletContext.Provider value={{ account, provider, connectWallet, disconnectWallet }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}

