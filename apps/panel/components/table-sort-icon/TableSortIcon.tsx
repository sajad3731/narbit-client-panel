"use client";
import { useTheme } from "@narbit/uikit";

const TableSortIcon = ({ type }: { type: "all" | "up" | "down" }) => {
  const { theme } = useTheme();
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="stroke-[1.5]"
    >
      <g opacity="0.5">
        <path
          d="M5 9L8 12L11 9"
          stroke={
            type === "down" ? (theme !== "light" ? "#fff" : "#000") : "#A1A1AA"
          }
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 6L8 3L11 6"
          stroke={
            type === "up" ? (theme !== "light" ? "#fff" : "#000") : "#A1A1AA"
          }
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};

export default TableSortIcon;
