import React from "react";
import { SingleWalletTab } from "./SingleWalletTab";

interface GoldenEagleShellProps {
  userId?: string;
  onWithdrawClick?: () => void;
}

export const GoldenEagleShell: React.FC<GoldenEagleShellProps> = ({
  userId,
  onWithdrawClick,
}) => {
  if (!userId) return null;
  return (
    <SingleWalletTab
      userId={userId}
      onWithdrawClick={onWithdrawClick}
    />
  );
};

export default GoldenEagleShell;
