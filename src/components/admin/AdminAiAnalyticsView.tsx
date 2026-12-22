"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookPlus,
  ChevronDown,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import type {
  AnalyticsTimeRange,
  ChatSessionItem,
  TopicStatItem,
  UsageSeriesPoint,
} from "@/types/admin";
import { computeChatAnalytics } from "@/server/services/chatAnalytics";

interface AdminAiAnalyticsViewProps {
  chatSessions: ChatSessionItem[];
  isRefreshing?: boolean;
  onRefresh?: () => Promise<void> | void;
  onInspectSessions: (sessionIds: string[], filterLabel: string) => void;
  onCreateDocFromQuestion: (questionText: string, topic: string) => void;
}

type ChartMetricMode = "volume" | "conversions";

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "< 1m";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function UsageChart({
  series,
  mode,
}: {
  series: UsageSeriesPoint[];
  mode: ChartMetricMode;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartHeight = 200;
  const chartWidth = 760;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const hasAnyData = series.some(
    (p) => p.sessions > 0 || p.messages > 0 || p.conversions > 0
  );

  const maxPrimary = useMemo(() => {
    if (series.length === 0) return 4;
    if (mode === "conversions") {
      return Math.max(2, ...series.map((p) => p.conversions), ...series.map((p) => p.sessions));
    }
    return Math.max(2, ...series.map((p) => p.sessions));
  }, [series, mode]);

  const maxSecondary = useMemo(() => {
    if (series.length === 0) return 4;
    return Math.max(4, ...series.map((p) => p.messages));
  }, [series]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const stepX = series.length > 0 ? plotW / series.length : plotW;
  const barW = Math.min(26, Math.max(6, stepX * 0.52));

  const xLabelStride =
    series.length <= 8 ? 1 : series.length <= 16 ? 2 : series.length <= 32 ? 5 : 8;

  const linePoints =
    mode === "volume" && series.length > 0
      ? series
          .map((pt, idx) => {
            const x = padLeft + idx * stepX + stepX / 2;
            const y = padTop + plotH - (pt.messages / maxSecondary) * plotH;
            return `${x},${y}`;
          })
          .join(" ")
      : "";

  const hoveredPoint =
    hoveredIdx !== null && series[hoveredIdx] ? series[hoveredIdx] : null;

  if (!hasAnyData || series.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        No chatbot activity recorded in this time window. Switch to &ldquo;All&rdquo; or run a test chat to populate the usage graph.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Live hovered summary strip so numbers never overlap bars */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-h-[24px] text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
          {mode === "volume" ? (
            <>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#008BF8]" />
                Sessions (bars)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-3 h-0.5 bg-[#0F1923]" />
                Total Messages (line)
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-200" />
                Sessions
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                Leads &amp; Bookings
              </span>
            </>
          )}
        </div>

        <div className="text-[11px] text-slate-500">
          {hoveredPoint ? (
            <span className="font-semibold text-[#0F1923]">
              {hoveredPoint.fullDate}: {hoveredPoint.sessions} chat
              {hoveredPoint.sessions === 1 ? "" : "s"} · {hoveredPoint.messages}{" "}
              msgs · {hoveredPoint.conversions} high intent
            </span>
          ) : (
            <span>Hover any day on the chart for exact daily counts</span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[540px] h-52 select-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Y-Axis horizontal grid lines */}
          {yTicks.map((t) => {
            const y = padTop + plotH - t * plotH;
            const val = Math.round(t * maxPrimary);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={chartWidth - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray={t === 0 ? undefined : "3 3"}
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {series.map((pt, idx) => {
            const cx = padLeft + idx * stepX + stepX / 2;
            const isHovered = hoveredIdx === idx;

            if (mode === "conversions") {
              const sessH = (pt.sessions / maxPrimary) * plotH;
              const convH = (pt.conversions / maxPrimary) * plotH;
              return (
                <g
                  key={pt.dateKey}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="cursor-pointer"
                >
                  {isHovered && (
                    <rect
                      x={padLeft + idx * stepX}
                      y={padTop}
                      width={stepX}
                      height={plotH}
                      fill="#F1F5F9"
                      rx={4}
                    />
                  )}
                  <rect
                    x={cx - barW / 2}
                    y={padTop + plotH - sessH}
                    width={barW}
                    height={Math.max(pt.sessions > 0 ? 3 : 0, sessH)}
                    rx={3}
                    fill="#CBD5E1"
                  />
                  <rect
                    x={cx - barW / 2}
                    y={padTop + plotH - convH}
                    width={barW}
                    height={Math.max(pt.conversions > 0 ? 3 : 0, convH)}
                    rx={3}
                    fill="#059669"
                  />
                </g>
              );
            }

            const barH = (pt.sessions / maxPrimary) * plotH;
            return (
              <g
                key={pt.dateKey}
                onMouseEnter={() => setHoveredIdx(idx)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={padLeft + idx * stepX}
                    y={padTop}
                    width={stepX}
                    height={plotH}
                    fill="#F1F5F9"
                    rx={4}
                  />
                )}
                <rect
                  x={cx - barW / 2}
                  y={padTop + plotH - barH}
                  width={barW}
                  height={Math.max(pt.sessions > 0 ? 3 : 0, barH)}
                  rx={3}
                  fill={isHovered ? "#0077D6" : "#008BF8"}
                  opacity={pt.sessions === 0 ? 0.15 : 0.9}
                />
              </g>
            );
          })}

          {/* Messages Line Overlay (volume mode) */}
          {mode === "volume" && series.length > 1 && (
            <polyline
              fill="none"
              stroke="#0F1923"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={linePoints}
              className="pointer-events-none"
            />
          )}

          {mode === "volume" &&
            series.map((pt, idx) => {
              const cx = padLeft + idx * stepX + stepX / 2;
              const cy = padTop + plotH - (pt.messages / maxSecondary) * plotH;
              const isHovered = hoveredIdx === idx;
              if (pt.messages === 0 && !isHovered) return null;
              return (
                <circle
                  key={`${pt.dateKey}-dot`}
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 4 : 2.5}
                  fill={isHovered ? "#008BF8" : "#0F1923"}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  className="pointer-events-none"
                />
              );
            })}

          {/* X-axis Labels */}
          {series.map((pt, idx) => {
            const showLabel =
              idx === 0 ||
              idx === series.length - 1 ||
              idx % xLabelStride === 0;
            if (!showLabel) return null;
            const cx = padLeft + idx * stepX + stepX / 2;
            return (
              <text
                key={`${pt.dateKey}-lbl`}
                x={cx}
                y={chartHeight - 6}
                textAnchor="middle"
                fontSize="10"
                fill={hoveredIdx === idx ? "#0F1923" : "#94A3B8"}
                fontWeight={hoveredIdx === idx ? "600" : "400"}
              >
                {pt.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function AdminAiAnalyticsView({
  chatSessions,
  isRefreshing = false,
  onRefresh,
  onInspectSessions,
  onCreateDocFromQuestion,
}: AdminAiAnalyticsViewProps) {
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>("all");
  const [chartMode, setChartMode] = useState<ChartMetricMode>("volume");
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});

  const analytics = useMemo(
    () => computeChatAnalytics(chatSessions, timeRange),
    [chatSessions, timeRange]
  );

  const toggleTopic = (topicName: string) => {
    setExpandedTopics((prev) => ({ ...prev, [topicName]: !prev[topicName] }));
  };

  return (
    <div className="space-y-5">
      {/* Header + Time Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Chatbot Usage &amp; Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {analytics.dateRangeLabel} · {analytics.totalSessions} session
            {analytics.totalSessions === 1 ? "" : "s"} and {analytics.visitorMessages}{" "}
            visitor question{analytics.visitorMessages === 1 ? "" : "s"} analyzed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            {(
              [
                { id: "7d", label: "7D" },
                { id: "14d", label: "14D" },
                { id: "30d", label: "30D" },
                { id: "all", label: "All" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeRange(opt.id)}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  timeRange === opt.id
                    ? "bg-[#0F1923] text-white"
                    : "text-slate-600 hover:text-[#0F1923]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {onRefresh && (
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-500 ${
                  isRefreshing ? "animate-spin text-[#008BF8]" : ""
                }`}
              />
              <span>Refresh</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Single-Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Conversations
          </span>
          <div className="text-2xl font-bold text-[#0F1923]">
            {analytics.totalSessions}
          </div>
          <p className="text-[11px] text-slate-500">
            {analytics.totalMessages} messages · {analytics.engagedRate}% multi-turn
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            High-Intent Rate
          </span>
          <div className="text-2xl font-bold text-[#0F1923]">
            {analytics.combinedConversionRate}%
          </div>
          <p className="text-[11px] text-slate-500">
            {analytics.leadCaptureCount} contact{analytics.leadCaptureCount === 1 ? "" : "s"} ·{" "}
            {analytics.calendlyCount} booking link{analytics.calendlyCount === 1 ? "" : "s"} shown · {analytics.supportTicketCount} ticket
            {analytics.supportTicketCount === 1 ? "" : "s"}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Avg Chat Depth
          </span>
          <div className="text-2xl font-bold text-[#0F1923]">
            {analytics.avgMessagesPerSession} msgs
          </div>
          <p className="text-[11px] text-slate-500">
            Avg duration {formatDuration(analytics.avgDurationSeconds)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            KB Grounding Rate
          </span>
          <div className="text-2xl font-bold text-[#0F1923]">
            {analytics.groundingRate}%
          </div>
          <p className="text-[11px] text-slate-500">
            {analytics.groundedReplies} of {analytics.totalBotReplies} bot replies cited docs
          </p>
        </div>
      </div>

      {/* Usage Graph */}
      <div className="bg-white rounded-xl border border-slate-200/85 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#008BF8]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F1923]">
                Chatbot Usage Over Time
              </h2>
              <p className="text-[11px] text-slate-500">
                Daily conversation volume, message count, and high-intent chats (booked a call, wants a call, asked about pricing).
              </p>
            </div>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F5F7FB] p-0.5 text-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setChartMode("volume")}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                chartMode === "volume"
                  ? "bg-white text-[#0F1923] shadow-2xs"
                  : "text-slate-500 hover:text-[#0F1923]"
              }`}
            >
              Volume
            </button>
            <button
              type="button"
              onClick={() => setChartMode("conversions")}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                chartMode === "conversions"
                  ? "bg-white text-[#0F1923] shadow-2xs"
                  : "text-slate-500 hover:text-[#0F1923]"
              }`}
            >
              High intent
            </button>
          </div>
        </div>

        <UsageChart series={analytics.usageSeries} mode={chartMode} />
      </div>

      {/* Most Asked Questions — Grouped by Topic */}
      <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0F1923]">
              Most Asked Questions by Topic
            </h2>
            <p className="text-[11px] text-slate-500">
              Visitor prompts grouped into business topics. Click any topic row to view exact questions, matching sessions, or add a KB doc.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            {analytics.topicBreakdown.length} active topic
            {analytics.topicBreakdown.length === 1 ? "" : "s"}
          </span>
        </div>

        {analytics.topicBreakdown.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            No visitor questions recorded in this period yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Topic</th>
                  <th className="py-2.5 px-4">Questions</th>
                  <th className="py-2.5 px-4 w-44">Volume Share</th>
                  <th className="py-2.5 px-4">Sessions</th>
                  <th className="py-2.5 px-4">KB Coverage</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.topicBreakdown.map((item: TopicStatItem) => {
                  const isExpanded = Boolean(expandedTopics[item.topic]);
                  const hasWeakCoverage = item.gapCount > item.groundedCount;
                  const topQuestion = item.topQuestions[0]?.text || item.topic;

                  return (
                    <TopicTableGroup
                      key={item.topic}
                      item={item}
                      isExpanded={isExpanded}
                      hasWeakCoverage={hasWeakCoverage}
                      topQuestion={topQuestion}
                      onToggle={() => toggleTopic(item.topic)}
                      onInspectSessions={onInspectSessions}
                      onCreateDocFromQuestion={onCreateDocFromQuestion}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Entry Pages & Cited Knowledge Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Entry Pages Table */}
        <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#0F1923]">
              Entry Pages Performance
            </h2>
            <p className="text-[11px] text-slate-500">
              Which website pages visitors start Spark chats from and how often they convert.
            </p>
          </div>

          {analytics.entryPages.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No entry page data in this period.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Page</th>
                    <th className="py-2.5 px-3 text-right">Chats</th>
                    <th className="py-2.5 px-3 text-right">Avg Msgs</th>
                    <th className="py-2.5 px-3 text-right">Leads</th>
                    <th className="py-2.5 px-3 text-right">Calendly</th>
                    <th className="py-2.5 px-4 text-right">Conv %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.entryPages.map((pg) => (
                    <tr key={pg.pageUri} className="hover:bg-[#F5F7FB]/60">
                      <td className="py-2.5 px-4">
                        <p className="font-semibold text-[#0F1923]">{pg.label}</p>
                        <p className="text-[10.5px] font-mono text-slate-400">
                          {pg.pageUri}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-700">
                        {pg.sessions}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {pg.avgMessages}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {pg.leads}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {pg.calendly}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                        {pg.conversionRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cited Knowledge Docs & Pages Table */}
        <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#0F1923]">
              Most Cited Pages &amp; Docs
            </h2>
            <p className="text-[11px] text-slate-500">
              Website routes and knowledge assets Spark references when answering questions.
            </p>
          </div>

          {analytics.topCitations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No citations recorded in this period.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Referenced Route / Asset</th>
                    <th className="py-2.5 px-3 text-right">Citations</th>
                    <th className="py-2.5 px-4 text-right">Share %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.topCitations.map((cite) => (
                    <tr key={cite.path} className="hover:bg-[#F5F7FB]/60">
                      <td className="py-2.5 px-4">
                        <p className="font-semibold text-[#0F1923]">{cite.label}</p>
                        <p className="text-[10.5px] font-mono text-slate-400">
                          {cite.path}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-700">
                        {cite.count}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#008BF8]">
                        {cite.sharePercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TopicTableGroup({
  item,
  isExpanded,
  hasWeakCoverage,
  topQuestion,
  onToggle,
  onInspectSessions,
  onCreateDocFromQuestion,
}: {
  item: TopicStatItem;
  isExpanded: boolean;
  hasWeakCoverage: boolean;
  topQuestion: string;
  onToggle: () => void;
  onInspectSessions: (sessionIds: string[], filterLabel: string) => void;
  onCreateDocFromQuestion: (questionText: string, topic: string) => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
      >
        <td className="py-3 px-4 font-semibold text-[#0F1923]">
          <div className="flex items-center gap-2">
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span>{item.topic}</span>
          </div>
        </td>

        <td className="py-3 px-4 font-semibold text-slate-700">
          {item.count}
        </td>

        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#008BF8]"
                style={{ width: `${Math.max(4, item.sharePercent)}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-slate-600 w-9 text-right">
              {item.sharePercent}%
            </span>
          </div>
        </td>

        <td className="py-3 px-4 text-slate-600">
          {item.sessionsCount} chat{item.sessionsCount === 1 ? "" : "s"}
          {item.conversions > 0 && (
            <span className="text-[10.5px] text-emerald-700 font-semibold ml-1.5">
              ({item.conversions} conv)
            </span>
          )}
        </td>

        <td className="py-3 px-4 whitespace-nowrap">
          {hasWeakCoverage ? (
            <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-semibold">
              Weak KB Match ({item.gapCount} uncited)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-semibold">
              Grounded ({item.groundedCount}/{item.count})
            </span>
          )}
        </td>

        <td
          className="py-3 px-4 text-right whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onInspectSessions(item.sessionIds, `Topic: ${item.topic}`)
              }
              className="h-7 px-2.5 rounded-md border border-slate-200 bg-white hover:border-[#008BF8] hover:text-[#008BF8] text-[11px] font-semibold text-slate-700 transition cursor-pointer inline-flex items-center gap-1"
            >
              <span>Sessions ({item.sessionsCount})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onCreateDocFromQuestion(topQuestion, item.topic)}
              className="h-7 px-2.5 rounded-md bg-[#0F1923] hover:bg-slate-800 text-white text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
            >
              <BookPlus className="w-3 h-3" />
              <span>Add Doc</span>
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && item.topQuestions.length > 0 && (
        <tr className="bg-[#F8FAFD]">
          <td colSpan={6} className="px-6 py-3">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Questions asked under {item.topic}
            </p>
            <div className="space-y-1.5">
              {item.topQuestions.map((q) => (
                <div
                  key={q.text}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200/80"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="text-xs font-medium text-[#0F1923]">
                      &ldquo;{q.text}&rdquo;
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-500">
                      {q.count}× ({q.sessionIds.length} chat
                      {q.sessionIds.length === 1 ? "" : "s"})
                    </span>
                    {q.hasGap && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-semibold">
                        Uncited
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectSessions(q.sessionIds, q.text)}
                      className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
                    >
                      Inspect Chat{q.sessionIds.length === 1 ? "" : "s"}
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => onCreateDocFromQuestion(q.text, item.topic)}
                      className="text-[11px] font-semibold text-slate-700 hover:text-[#0F1923] hover:underline cursor-pointer"
                    >
                      Add FAQ Doc
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
