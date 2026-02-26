import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChair,
  faDoorOpen,
  faChalkboard,
} from "@fortawesome/free-solid-svg-icons";

const TheaterSeatMap = ({ seatInfo, allocations = [], rows = 10 }) => {

  const getSeatInfoAt = (rIdx, cIdx, seatLetter) => {
    let backendCol = cIdx * 2 + (seatLetter === "A" ? 0 : 1);

    if (seatInfo && seatInfo.row === rIdx && seatInfo.col === backendCol) {
      return { type: "self", data: seatInfo };
    }

    if (allocations && allocations.length > 0) {
      const found = allocations.find(
        (a) => a.row === rIdx && a.col === backendCol,
      );
      if (found) return { type: "occupied", data: found };
    }

    return null;
  };

  const renderBench = (rIdx, cIdx) => {
    const seatA = getSeatInfoAt(rIdx, cIdx, "A");
    const seatB = getSeatInfoAt(rIdx, cIdx, "B");

    const getSeatStyles = (info) => {
      if (!info)
        return "bg-white/[0.03] text-white/20 border-white/5 hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]";
      if (info.type === "self")
        return "bg-[var(--primary)] text-white border-[var(--primary)] shadow-[0_0_15px_rgba(99,102,241,0.6)] z-20 scale-110 ring-2 ring-white/20";
      return "bg-red-500/10 text-red-500/50 border-red-500/20 cursor-not-allowed";
    };

    return (
      <div
        key={`${rIdx}-${cIdx}`}
        className="flex gap-1 p-1.5 bg-black/20 rounded-lg border border-white/5 shadow-inner transition-all hover:bg-white/[0.05]"
      >
        {/* Seat A */}
        <div className="relative group/seat">
          <div
            className={`w-8 h-8 rounded-md flex flex-col items-center justify-center border transition-all duration-300 ${getSeatStyles(seatA)}`}
            title={
              seatA?.data?.student?.username ||
              seatA?.data?.student?.name ||
              (seatA ? "Occupied" : "Available")
            }
          >
            <FontAwesomeIcon icon={faChair} className="text-[10px]" />
            <span className="text-[6px] font-black leading-none mt-0.5 opacity-80 uppercase">
              {seatA?.data?.student?.department
                ? seatA.data.student.department.length > 5
                  ? seatA.data.student.department.substring(0, 4)
                  : seatA.data.student.department
                : "A"}
            </span>
          </div>

          {seatA?.type === "self" && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--primary)] text-white text-[8px] font-black py-1 px-2 rounded-lg whitespace-nowrap animate-bounce shadow-lg z-30 border border-white/20">
              MY SEAT
              <div className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-2 h-2 bg-[var(--primary)] rotate-45"></div>
            </div>
          )}
        </div>

        {/* Seat B */}
        <div className="relative group/seat">
          <div
            className={`w-8 h-8 rounded-md flex flex-col items-center justify-center border transition-all duration-300 ${getSeatStyles(seatB)}`}
            title={
              seatB?.data?.student?.username ||
              seatB?.data?.student?.name ||
              (seatB ? "Occupied" : "Available")
            }
          >
            <FontAwesomeIcon icon={faChair} className="text-[10px]" />
            <span className="text-[6px] font-black leading-none mt-0.5 opacity-80 uppercase">
              {seatB?.data?.student?.department
                ? seatB.data.student.department.length > 5
                  ? seatB.data.student.department.substring(0, 4)
                  : seatB.data.student.department
                : "B"}
            </span>
          </div>

          {seatB?.type === "self" && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--primary)] text-white text-[8px] font-black py-1 px-2 rounded-lg whitespace-nowrap animate-bounce shadow-lg z-30 border border-white/20">
              MY SEAT
              <div className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-2 h-2 bg-[var(--primary)] rotate-45"></div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="glass-panel p-6 relative overflow-hidden bg-[#020617]/80 backdrop-blur-xl w-full max-w-lg mx-auto flex flex-col items-center select-none shadow-2xl border border-white/10 rounded-[2rem]">
      {/* Screen / Front */}
      <div className="w-full flex flex-col items-center mb-8 relative">
        <div className="h-1 w-2/3 bg-gradient-to-r from-transparent via-[var(--primary)]/50 to-transparent rounded-full mb-2 shadow-[0_0_20px_rgba(99,102,241,0.3)]"></div>
        <div className="flex items-center gap-2 px-3 py-1 bg-[var(--primary)]/10 rounded-full border border-[var(--primary)]/20 text-[var(--primary)] text-[9px] font-black uppercase tracking-[0.3em]">
          <FontAwesomeIcon icon={faChalkboard} /> Stage / Screen Area
        </div>

        {/* Decorative Grid Lines */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none bg-[linear-gradient(to_bottom,transparent_0%,rgba(99,102,241,0.1)_100%)] h-12"></div>
      </div>

      {/* Main Seat Grid */}
      <div className="flex justify-center gap-4 md:gap-8 perspective-[1000px] mb-6">
        {/* Left Column */}
        <div className="flex flex-col gap-2 transform rotate-y-2 origin-right">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="flex items-center gap-2">
              <span className="text-[8px] font-black text-white/10 w-4 text-right">
                {rIdx + 1}
              </span>
              {renderBench(rIdx, 0)}
            </div>
          ))}
        </div>

        {/* Center Aisle */}
        <div className="w-6 flex flex-col items-center justify-center opacity-10">
          <div className="h-full w-px bg-dashed border-l border-dashed border-white"></div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-2 transform -rotate-y-2 origin-left">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="flex items-center gap-2">
              {renderBench(rIdx, 1)}
              <span className="text-[8px] font-black text-white/10 w-4 text-left">
                {rIdx + 1}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Entrance Door */}
      <div className="w-full flex justify-center mt-2 mb-6">
        <div className="flex items-center gap-2 px-4 py-1.5 bg-white/[0.03] border border-white/5 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-all text-[9px] font-black uppercase tracking-[0.2em] cursor-help">
          <FontAwesomeIcon icon={faDoorOpen} />
          Entry / Exit
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 pt-4 border-t border-white/5 w-full">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-white/[0.03] border border-white/10"></div>
          <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wide">
            Available
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500/10 border border-red-500/20"></div>
          <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wide">
            Occupied
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-[var(--primary)] shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
          <span className="text-[9px] font-bold text-white uppercase tracking-wide">
            Your Seat
          </span>
        </div>
      </div>
    </div>
  );
};

export default TheaterSeatMap;
