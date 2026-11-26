import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  GitBranch,
  Layers,
  Clock,
  Radio,
} from 'lucide-react';
import { TrendWithNarratives } from '../../services/trendService';
import { formatPercent, formatPriorityTierBadge } from '../../utils/telemetryFormatters';
import { formatStatementCard, formatStoryLabel, resolveAppRoute } from '../../utils/narrativeIdentity';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { listItemEnter } from '../../utils/motion';

export interface TrendNarrativeTreeProps {
  trends: TrendWithNarratives[];
  defaultExpanded?: boolean;
}

export const TrendNarrativeTree: React.FC<TrendNarrativeTreeProps> = ({
  trends,
  defaultExpanded = true,
}) => {
  return (
    <div className="space-y-3" role="tree" aria-label="Hierarchical Trend and Narrative Tree">
      {trends.map((trend) => (
        <TrendTreeNode
          key={trend.trend_id || trend.topic_id}
          trend={trend}
          defaultExpanded={defaultExpanded}
        />
      ))}
    </div>
  );
};

interface TrendTreeNodeProps {
  trend: TrendWithNarratives;
  defaultExpanded?: boolean;
}

export const TrendTreeNode: React.FC<TrendTreeNodeProps> = ({
  trend,
  defaultExpanded = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showAllNarratives, setShowAllNarratives] = useState(false);

  useEffect(() => {
    setIsExpanded(defaultExpanded);
  }, [defaultExpanded]);

  const PROMINENT_NARRATIVE_LIMIT = 1;
  const trendId = trend.trend_id || trend.topic_id;
  const cleanTrendId = trend.cleanId;
  const displayTrendNumber = Number.isNaN(Number(cleanTrendId)) ? cleanTrendId : String(Number(cleanTrendId));
  const trendStatement = formatStatementCard({
    rawTitle: trend.trend_name,
    summary: trend.trend_summary,
    keywords: trend.representative_keywords,
    kind: 'trend',
  });
  const displayKeywords = (trend.representative_keywords || [])
    .filter((kw) => {
      const k = kw.keyword.trim();
      return (
        k.length > 2 &&
        !/^(breaking|actively|least|sells|sco|analyzing|update|news|report|insert|position|aims|attributes|pierluigi)$/i.test(
          k
        )
      );
    })
    .slice(0, 4);

  const handleToggleExpand = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    setIsExpanded((prev) => !prev);
  };

  const handleNavigateTrend = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    navigate(resolveAppRoute(`/trends/${trendId}`, location.pathname));
  };

  const handleTrendKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      navigate(resolveAppRoute(`/trends/${trendId}`, location.pathname));
    } else if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setIsExpanded((prev) => !prev);
    }
  };

  const narrativeCount = trend.narratives.length;

  return (
    <motion.div
      variants={listItemEnter}
      initial="initial"
      animate="animate"
      className="rounded-[24px] border border-slate-200/80 dark:border-[#2B323D] bg-white/95 dark:bg-[#181C22]/95 backdrop-blur-md shadow-xs hover:border-amber-400/40 dark:hover:border-amber-400/30 transition-all duration-200 overflow-hidden"
      role="treeitem"
      aria-expanded={isExpanded}
    >
      {/* 1. Parent Trend Node Header */}
      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 select-none">
        {/* Left Side: Expand/Collapse control + Trend Identity + Metadata */}
        <div className="flex items-start md:items-center gap-3.5 flex-1 min-w-0">
          {/* Dedicated Expand/Collapse button (only when narratives exist) */}
          {narrativeCount > 0 && (
            <button
              type="button"
              onClick={handleToggleExpand}
              aria-label={isExpanded ? `Collapse Trend #${cleanTrendId}` : `Expand Trend #${cleanTrendId}`}
              className="mt-0.5 md:mt-0 p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#20262E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/40 shrink-0 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-amber-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              )}
            </button>
          )}

          <div className="flex-1 min-w-0">
            {/* Trend Identity Badge & Contextual Metadata */}
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <button
                type="button"
                onClick={handleNavigateTrend}
                onKeyDown={handleTrendKeyDown}
                className="group/btn inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-500/15 hover:bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/25 dark:border-amber-400/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title={`Open dossier for Trend #${cleanTrendId}`}
              >
                <Radio className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                <span>Topic #{displayTrendNumber}</span>
              </button>

              {trend.percentage_of_dataset > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-700 text-[11px]">•</span>
                  <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#13171C] px-2.5 py-0.5 rounded-full border border-slate-200/70 dark:border-[#2B323D]">
                    {formatPercent(trend.percentage_of_dataset, 1, true)} of posts
                  </span>
                </>
              )}

              {narrativeCount > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-700 text-[11px]">•</span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {narrativeCount === 1 ? '1 narrative' : `${narrativeCount} narratives`}
                  </span>
                </>
              )}
            </div>

            {/* Human-Readable Trend Headline */}
            <h3
              onClick={handleNavigateTrend}
              className="text-[16px] font-bold text-slate-900 dark:text-white hover:text-[#2F65F6] dark:hover:text-[#60A5FA] transition-colors cursor-pointer mt-1"
            >
              {trendStatement.headline}
            </h3>

            {/* Non-redundant Follow-up Context */}
            {trendStatement.detail && (
              <p className="text-[12.5px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                {trendStatement.detail}
              </p>
            )}

            {/* Representative Keywords */}
            {displayKeywords.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-0.5">
                  Related:
                </span>
                {displayKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-[#20262E] px-2.5 py-0.5 rounded-full border border-slate-200/60 dark:border-[#2B323D]"
                  >
                    #{kw.keyword}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Message Volume & Trend Navigation Action */}
        <div className="flex items-center justify-between md:justify-end gap-5 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-[#252B32]">
          <div className="text-left md:text-right">
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-0.5">
              Posts
            </div>
            <div className="font-mono text-[18px] font-bold text-slate-900 dark:text-white">
              <AnimatedNumber value={trend.message_count} />
            </div>
          </div>

          <button
            type="button"
            onClick={handleNavigateTrend}
            aria-label={`View dossier for Trend #${cleanTrendId}`}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#20262E] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#2F65F6] hover:text-white dark:hover:bg-[#2F65F6] dark:hover:text-white transition-all duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F65F6]"
            title={`View Trend #${cleanTrendId} Dossier`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Hierarchical Child Narratives Sub-Tree */}
      <AnimatePresence initial={false}>
        {isExpanded && trend.narratives.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="border-t border-slate-100 dark:border-[#252B32] bg-slate-50/50 dark:bg-[#13171C]/90 px-4 sm:px-5 py-3"
          >
            <div className="relative pl-6 ml-3 border-l-2 border-slate-200 dark:border-[#2B323D] space-y-2.5 my-1" role="group">
              {(showAllNarratives
                ? trend.narratives
                : trend.narratives.slice(0, PROMINENT_NARRATIVE_LIMIT)
              ).map((narrative, idx, visibleArr) => {
                const isLast = idx === visibleArr.length - 1;
                return (
                  <NarrativeTreeNode
                    key={narrative.narrative_id}
                    narrative={narrative}
                    parentTrendId={trendId}
                    parentCleanTrendId={cleanTrendId}
                    parentHeadline={trendStatement.headline}
                    isLast={isLast}
                  />
                );
              })}

              {trend.narratives.length > PROMINENT_NARRATIVE_LIMIT && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllNarratives((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2F65F6] dark:text-[#60A5FA] bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/80 dark:hover:bg-blue-900/40 px-3.5 py-1.5 rounded-full border border-[#2F65F6]/30 dark:border-blue-800/50 transition-colors cursor-pointer"
                  >
                    {showAllNarratives ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 rotate-180 transition-transform" />
                        <span>Show only most prominent narrative</span>
                      </>
                    ) : (
                      <>
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>View all {trend.narratives.length} narratives</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface NarrativeTreeNodeProps {
  narrative: TrendWithNarratives['narratives'][0];
  parentTrendId: string;
  parentCleanTrendId: string;
  parentHeadline?: string;
  isLast: boolean;
}

export const NarrativeTreeNode: React.FC<NarrativeTreeNodeProps> = ({
  narrative,
  parentTrendId,
  parentCleanTrendId,
  parentHeadline,
  isLast: _isLast,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const storyLabel = formatStoryLabel(narrative.narrative_id);

  // IMPORTANT: pass narrative_summary first — headline_claim often contains raw "[tags] kw1, kw2"
  const narrativeStatement = formatStatementCard({
    rawTitle: narrative.narrative_name,
    summary: narrative.narrative_summary,
    claim: narrative.headline_claim,
    kind: 'narrative',
  });
  const isDuplicateOfParent =
    Boolean(parentHeadline) &&
    narrativeStatement.headline.toLowerCase() === parentHeadline!.toLowerCase();
  const displayTitle = isDuplicateOfParent && narrativeStatement.detail
    ? narrativeStatement.detail
    : narrativeStatement.headline;
  const displaySubtext = isDuplicateOfParent
    ? narrative.narrative_summary && narrative.narrative_summary !== displayTitle
      ? null
      : `Tracked across ${narrative.message_count.toLocaleString()} posts${narrative.distinct_sources_count ? ` in ${narrative.distinct_sources_count} channels` : ''}`
    : narrativeStatement.detail;

  const handleClick = () => {
    // Navigate to existing narrative route, preserving console/public context
    navigate(
      resolveAppRoute(
        `/narratives/${narrative.narrative_id}?trend=${encodeURIComponent(parentTrendId)}`,
        location.pathname
      ),
      {
        state: {
          fromTrend: parentTrendId,
          cleanTrendId: parentCleanTrendId,
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div className="relative group">
      {/* Tree Connector Branch Line */}
      <div
        className="absolute -left-[26px] top-1/2 -translate-y-1/2 w-6 h-[2px] bg-slate-200 dark:border-[#2B323D] group-hover:bg-[#2F65F6]/60 transition-colors"
        aria-hidden="true"
      />

      {/* Clickable Narrative Child Node Card */}
      <div
        role="treeitem"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-[18px] bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-[#2B323D] hover:bg-slate-50 dark:hover:bg-[#1E242E] hover:border-[#2F65F6]/50 dark:hover:border-[#2F65F6]/40 shadow-2xs hover:shadow-xs transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F65F6]"
      >
        {/* Left Column: Narrative ID, Priority Badge, Headline Claim */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 rounded-full border border-rose-100 dark:border-rose-900/40 inline-flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              <span>{storyLabel}</span>
            </span>

            {narrative.is_dominant ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-900/40">
                Main Angle
              </span>
            ) : narrative.is_dominant === false ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-slate-50 dark:bg-slate-850/40 text-slate-600 dark:text-slate-400 border-slate-200/60 dark:border-slate-700/40">
                Other Angle
              </span>
            ) : null}

            {(() => {
              const tierBadge = formatPriorityTierBadge(narrative.priority_tier);
              return (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tierBadge.bg} ${tierBadge.text} ${tierBadge.border}`}
                >
                  {tierBadge.label}
                </span>
              );
            })()}

            <span className="text-slate-300 dark:text-slate-700 text-[11px]">•</span>
            <span
              className="font-mono text-[11px] text-slate-500 dark:text-slate-400"
              title="Priority signal score (0.00–1.00)"
            >
              Impact: {narrative.priority_signal_score.toFixed(2)}
            </span>
          </div>

          <div className="text-[14px] font-bold text-slate-900 dark:text-white group-hover:text-[#2F65F6] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1">
            {displayTitle}
          </div>
          {displaySubtext && (
            <div className="text-[12px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
              {displaySubtext}
            </div>
          )}
        </div>

        {/* Right Column: Message Count & Arrow indicator */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-[#252B32] text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-mono">
            <Layers className="w-3 h-3 text-slate-400" />
            <span>
              <strong className="text-slate-900 dark:text-white">{narrative.message_count}</strong> msgs
            </span>
          </div>

          {narrative.first_observed_at && (
            <div className="hidden lg:flex items-center gap-1 font-mono">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{new Date(narrative.first_observed_at).toLocaleDateString()}</span>
            </div>
          )}

          <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-[#20262E] flex items-center justify-center text-slate-400 group-hover:bg-[#2F65F6] group-hover:text-white transition-all duration-150 shrink-0">
            <ArrowUpRight className="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
};
