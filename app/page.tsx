'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FiSend,
  FiHash,
  FiTrendingUp,
  FiClock,
  FiCopy,
  FiCheck,
  FiAlertCircle,
  FiRefreshCw,
  FiTrash2,
  FiChevronRight,
  FiTarget,
  FiFileText,
  FiMessageSquare,
  FiZap,
  FiActivity,
  FiLayers,
} from 'react-icons/fi'
import {
  FaInstagram,
  FaTiktok,
  FaLinkedin,
  FaYoutube,
} from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '699eb57df50f9aff5abeef18'
const HISTORY_KEY = 'socialgrowth-history'
const MAX_HISTORY = 10

// ─── Theme ───────────────────────────────────────────────────────────────────

const THEME_VARS = {
  '--background': '230 25% 7%',
  '--foreground': '220 20% 95%',
  '--card': '230 22% 11%',
  '--card-foreground': '220 20% 95%',
  '--primary': '250 80% 62%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '230 20% 18%',
  '--secondary-foreground': '220 20% 90%',
  '--muted': '230 18% 16%',
  '--muted-foreground': '220 10% 55%',
  '--accent': '250 60% 50%',
  '--accent-foreground': '0 0% 100%',
  '--border': '230 18% 20%',
  '--input': '230 18% 16%',
  '--ring': '250 80% 62%',
  '--destructive': '0 70% 55%',
  '--destructive-foreground': '0 0% 100%',
} as React.CSSProperties

// ─── Types ───────────────────────────────────────────────────────────────────

interface ContentIdea {
  title: string
  description: string
  viral_potential: string
}

interface EngagementTip {
  tip: string
  explanation: string
}

interface SocialGrowthResponse {
  content_ideas: ContentIdea[]
  script: string
  caption: string
  hashtags: string[]
  engagement_strategy: EngagementTip[]
  best_posting_time: string
  platform: string
  niche: string
}

interface FormData {
  niche: string
  platform: string
  contentType: string
  topic: string
  tone: string
}

interface HistoryEntry {
  id: string
  timestamp: number
  formData: FormData
  response: SocialGrowthResponse
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_RESPONSE: SocialGrowthResponse = {
  content_ideas: [
    {
      title: '30-Day Transformation Challenge',
      description: 'Document a 30-day fitness journey with daily progress updates, workout tips, and meal prep content. End with a dramatic before/after reveal.',
      viral_potential: 'High',
    },
    {
      title: 'Myth-Busting Monday Series',
      description: 'Weekly series debunking common fitness myths with scientific backing. Each post tackles one popular misconception with clear, digestible facts.',
      viral_potential: 'Medium',
    },
    {
      title: 'Quick Kitchen Hack: Protein Edition',
      description: 'Short-form content showing 3 unexpected high-protein meals that take under 5 minutes to prepare, perfect for busy professionals.',
      viral_potential: 'High',
    },
  ],
  script: "Hook: \"Stop doing crunches if you want visible abs.\"\n\nBody: Here's what actually works - and it's not what most fitness influencers tell you.\n\nFirst, abs are made in the kitchen. You need to be in a caloric deficit to reduce body fat percentage below 15% for men, 22% for women.\n\nSecond, compound movements like deadlifts, squats, and overhead presses engage your core more effectively than 1000 sit-ups ever will.\n\nThird, progressive overload on weighted ab exercises - cable crunches, hanging leg raises, and ab wheel rollouts - builds the actual muscle.\n\nCTA: Save this for your next gym session. Follow for more evidence-based fitness tips.",
  caption: "The truth about getting visible abs that nobody talks about. It's not about doing more crunches - it's about training smarter and eating right. Which tip surprised you the most? Drop a comment below!",
  hashtags: ['#FitnessTips', '#AbWorkout', '#FitnessMyths', '#GymMotivation', '#HealthyLifestyle', '#WorkoutTips', '#FitnessJourney', '#CoreWorkout', '#NutritionTips', '#FitFam'],
  engagement_strategy: [
    {
      tip: 'Ask a polarizing question in the caption',
      explanation: 'Questions like "Do you agree?" or "Which tip surprised you?" drive comments. The algorithm prioritizes posts with high comment engagement, pushing your content to more feeds.',
    },
    {
      tip: 'Reply to every comment within the first hour',
      explanation: 'The first 60 minutes after posting are critical. Rapid responses signal to the algorithm that your post is generating active conversation, boosting its reach significantly.',
    },
    {
      tip: 'Use the Stitch or Duet format',
      explanation: 'Responding to popular fitness creators with your expert take taps into their audience. This cross-pollination strategy can rapidly grow your follower base.',
    },
  ],
  best_posting_time: 'Tuesday and Thursday between 6:00 AM - 8:00 AM EST, or 5:00 PM - 7:00 PM EST for maximum reach',
  platform: 'Instagram',
  niche: 'Fitness',
}

// ─── Platform Config ─────────────────────────────────────────────────────────

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: FaInstagram, color: 'text-pink-400' },
  { value: 'tiktok', label: 'TikTok', icon: FaTiktok, color: 'text-cyan-400' },
  { value: 'twitter', label: 'Twitter/X', icon: FaXTwitter, color: 'text-gray-300' },
  { value: 'linkedin', label: 'LinkedIn', icon: FaLinkedin, color: 'text-blue-400' },
  { value: 'youtube', label: 'YouTube', icon: FaYoutube, color: 'text-red-400' },
]

const CONTENT_TYPES = ['Post', 'Reel/Short', 'Story', 'Thread', 'Long-form Video']
const TONES = ['Casual', 'Professional', 'Humorous', 'Inspirational', 'Educational']

// ─── Utility ─────────────────────────────────────────────────────────────────

function getPlatformIcon(platformName: string) {
  const p = PLATFORMS.find(
    (pl) => pl.label.toLowerCase().includes(platformName?.toLowerCase?.() ?? '') || pl.value.toLowerCase().includes(platformName?.toLowerCase?.() ?? '')
  )
  if (!p) return null
  const Icon = p.icon
  return <Icon className={`w-5 h-5 ${p.color}`} />
}

function getViralBadgeColor(potential: string): string {
  const lower = (potential ?? '').toLowerCase()
  if (lower.includes('high')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (lower.includes('medium')) return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  if (lower.includes('low')) return 'bg-red-500/20 text-red-400 border-red-500/30'
  return 'bg-violet-500/20 text-violet-400 border-violet-500/30'
}

// ─── Markdown Renderer ──────────────────────────────────────────────────────

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-muted-foreground leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ─── ErrorBoundary ──────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Copy Button ─────────────────────────────────────────────────────────────

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [text])

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-all duration-200"
      title={label ?? 'Copy to clipboard'}
    >
      {copied ? (
        <>
          <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-emerald-400">Copied</span>
        </>
      ) : (
        <>
          <FiCopy className="w-3.5 h-3.5" />
          <span>{label ?? 'Copy'}</span>
        </>
      )}
    </button>
  )
}

// ─── Loading Skeleton ────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-60" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-lg bg-secondary/50 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-7 w-24 rounded-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── History Item ────────────────────────────────────────────────────────────

function HistoryItem({
  entry,
  onSelect,
  onDelete,
}: {
  entry: HistoryEntry
  onSelect: (entry: HistoryEntry) => void
  onDelete: (id: string) => void
}) {
  const [dateStr, setDateStr] = useState('')

  useEffect(() => {
    setDateStr(new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }))
  }, [entry.timestamp])

  return (
    <div className="group flex items-center gap-2 p-3 rounded-lg hover:bg-secondary/60 transition-colors cursor-pointer border border-transparent hover:border-border">
      <button
        onClick={() => onSelect(entry)}
        className="flex-1 text-left min-w-0"
      >
        <div className="flex items-center gap-2 mb-1">
          {getPlatformIcon(entry.formData.platform)}
          <span className="text-sm font-medium text-foreground truncate">
            {entry.formData.niche || 'Untitled'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {entry.formData.topic || entry.formData.contentType}
        </p>
        <p className="text-xs text-muted-foreground/60 mt-0.5">{dateStr}</p>
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onDelete(entry.id)
        }}
        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
        title="Delete"
      >
        <FiTrash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

// ─── Results Display ─────────────────────────────────────────────────────────

function ResultsDisplay({ data }: { data: SocialGrowthResponse }) {
  const contentIdeas = Array.isArray(data?.content_ideas) ? data.content_ideas : []
  const hashtags = Array.isArray(data?.hashtags) ? data.hashtags : []
  const engagementStrategy = Array.isArray(data?.engagement_strategy) ? data.engagement_strategy : []
  const script = data?.script ?? ''
  const caption = data?.caption ?? ''
  const bestPostingTime = data?.best_posting_time ?? ''
  const platform = data?.platform ?? ''
  const niche = data?.niche ?? ''

  return (
    <div className="space-y-5">
      {/* Platform & Niche Header */}
      <div className="flex items-center gap-3 mb-2">
        {getPlatformIcon(platform)}
        <div>
          <span className="text-sm font-medium text-foreground">{platform}</span>
          {niche && <span className="text-muted-foreground text-sm"> / {niche}</span>}
        </div>
      </div>

      {/* Content Ideas */}
      {contentIdeas.length > 0 && (
        <Card className="bg-card border-border overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FiZap className="w-4 h-4 text-amber-400" />
              Content Ideas
            </CardTitle>
            <CardDescription>Viral content concepts for your niche</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {contentIdeas.map((idea, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-secondary/40 border border-border/50 hover:border-border transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="text-sm font-semibold text-foreground flex-1">
                      {idea?.title ?? 'Untitled Idea'}
                    </h4>
                    <Badge
                      className={`text-[10px] shrink-0 ${getViralBadgeColor(idea?.viral_potential ?? '')}`}
                    >
                      <FiTrendingUp className="w-3 h-3 mr-1" />
                      {idea?.viral_potential ?? 'N/A'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {idea?.description ?? ''}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Script */}
      {script && (
        <Card className="bg-card border-border overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FiFileText className="w-4 h-4 text-violet-400" />
                Script / Post Body
              </CardTitle>
              <CopyButton text={script} label="Copy Script" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="p-4 rounded-lg bg-secondary/30 border border-border/40">
              {renderMarkdown(script)}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Caption & Hashtags */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Caption */}
        {caption && (
          <Card className="bg-card border-border overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <FiMessageSquare className="w-4 h-4 text-blue-400" />
                  Caption
                </CardTitle>
                <CopyButton text={caption} label="Copy" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="p-3 rounded-lg bg-secondary/30 border border-border/40">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {caption}
                </p>
              </div>
              <p className="text-xs text-muted-foreground/60 mt-2 text-right">
                {caption.length} characters
              </p>
            </CardContent>
          </Card>
        )}

        {/* Hashtags */}
        {hashtags.length > 0 && (
          <Card className="bg-card border-border overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <FiHash className="w-4 h-4 text-cyan-400" />
                  Hashtags
                </CardTitle>
                <CopyButton
                  text={hashtags.join(' ')}
                  label="Copy All"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {hashtags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-violet-500/15 text-violet-300 border border-violet-500/25 hover:bg-violet-500/25 transition-colors cursor-default"
                  >
                    {tag ?? ''}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground/60 mt-3">
                {hashtags.length} hashtags
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Engagement Strategy */}
      {engagementStrategy.length > 0 && (
        <Card className="bg-card border-border overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FiTarget className="w-4 h-4 text-emerald-400" />
              Engagement Strategy
            </CardTitle>
            <CardDescription>Tips to maximize reach and interaction</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {engagementStrategy.map((item, idx) => (
                <AccordionItem key={idx} value={`tip-${idx}`} className="border-border/50">
                  <AccordionTrigger className="text-sm text-foreground hover:no-underline py-3">
                    <span className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold shrink-0">
                        {idx + 1}
                      </span>
                      {item?.tip ?? 'Tip'}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed pl-8">
                    {item?.explanation ?? ''}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      {/* Best Posting Time */}
      {bestPostingTime && (
        <Card className="bg-card border-border overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FiClock className="w-4 h-4 text-orange-400" />
              Best Posting Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20">
              <FiClock className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              <p className="text-sm text-foreground leading-relaxed">{bestPostingTime}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  // Form state
  const [formData, setFormData] = useState<FormData>({
    niche: '',
    platform: 'instagram',
    contentType: 'Post',
    topic: '',
    tone: 'Casual',
  })

  // App state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SocialGrowthResponse | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((entries: HistoryEntry[]) => {
    setHistory(entries)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
    } catch {
      // ignore
    }
  }, [])

  // Generate content
  const handleGenerate = useCallback(async () => {
    if (!formData.niche.trim() && !formData.topic.trim()) {
      setError('Please enter at least a niche/industry or a topic.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setStatusMessage('Generating your social media content strategy...')
    setActiveAgentId(AGENT_ID)

    const platformLabel = PLATFORMS.find((p) => p.value === formData.platform)?.label ?? formData.platform

    const message = `Generate social media content for the following:
- Niche/Industry: ${formData.niche || 'General'}
- Target Platform: ${platformLabel}
- Content Type: ${formData.contentType}
- Topic/Trend: ${formData.topic || 'Trending topics in the niche'}
- Tone: ${formData.tone}

Please provide content ideas with viral potential ratings, a full script/post body, an engaging caption, relevant hashtags, engagement strategy tips, and the best posting time.`

    try {
      const apiResult = await callAIAgent(message, AGENT_ID)

      if (apiResult.success) {
        let data = apiResult?.response?.result
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data)
          } catch {
            setError('Received an unexpected response format. Please try again.')
            setLoading(false)
            setActiveAgentId(null)
            setStatusMessage(null)
            return
          }
        }

        const typedData = data as SocialGrowthResponse
        setResult(typedData)
        setStatusMessage(null)

        // Add to history
        const entry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          timestamp: Date.now(),
          formData: { ...formData },
          response: typedData,
        }
        const newHistory = [entry, ...history].slice(0, MAX_HISTORY)
        saveHistory(newHistory)
      } else {
        setError(apiResult?.error ?? apiResult?.response?.message ?? 'Failed to generate content. Please try again.')
        setStatusMessage(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      setStatusMessage(null)
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData, history, saveHistory])

  // Handle history selection
  const handleSelectHistory = useCallback((entry: HistoryEntry) => {
    setFormData(entry.formData)
    setResult(entry.response)
    setError(null)
    setShowHistory(false)
  }, [])

  // Handle history deletion
  const handleDeleteHistory = useCallback(
    (id: string) => {
      const filtered = history.filter((h) => h.id !== id)
      saveHistory(filtered)
    },
    [history, saveHistory]
  )

  // Display data
  const displayData = showSampleData ? SAMPLE_RESPONSE : result

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="dark min-h-screen bg-background text-foreground">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500">
                <FiTrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground tracking-tight">SocialGrowth AI</h1>
                <p className="text-xs text-muted-foreground -mt-0.5">Content Strategy Automation</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="sample-toggle" className="text-xs text-muted-foreground">
                  Sample Data
                </label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors border border-border"
              >
                <FiLayers className="w-3.5 h-3.5" />
                History
                {history.length > 0 && (
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-violet-500 text-white text-[10px] font-bold">
                    {history.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* History Sidebar (mobile: overlay, desktop: side panel) */}
            {showHistory && (
              <div className="lg:w-72 shrink-0">
                <Card className="bg-card border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">Generation History</CardTitle>
                      {history.length > 0 && (
                        <button
                          onClick={() => saveHistory([])}
                          className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {history.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-4">
                        No history yet. Generate content to see it here.
                      </p>
                    ) : (
                      <ScrollArea className="h-[400px] lg:h-[calc(100vh-240px)]">
                        <div className="space-y-1 pr-2">
                          {history.map((entry) => (
                            <HistoryItem
                              key={entry.id}
                              entry={entry}
                              onSelect={handleSelectHistory}
                              onDelete={handleDeleteHistory}
                            />
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              <Tabs defaultValue="generate" className="w-full">
                <TabsList className="w-full bg-secondary/50 border border-border mb-6">
                  <TabsTrigger value="generate" className="flex-1 gap-1.5 text-sm data-[state=active]:bg-card">
                    <FiSend className="w-3.5 h-3.5" />
                    Generate
                  </TabsTrigger>
                  <TabsTrigger value="results" className="flex-1 gap-1.5 text-sm data-[state=active]:bg-card">
                    <FiActivity className="w-3.5 h-3.5" />
                    Results
                  </TabsTrigger>
                </TabsList>

                {/* Generate Tab */}
                <TabsContent value="generate">
                  <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                    {/* Input Form */}
                    <div className="xl:col-span-2">
                      <Card className="bg-card border-border">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <FiLayers className="w-4 h-4 text-violet-400" />
                            Content Setup
                          </CardTitle>
                          <CardDescription>Configure your content generation parameters</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                          {/* Niche */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">
                              Niche / Industry *
                            </label>
                            <input
                              type="text"
                              value={formData.niche}
                              onChange={(e) => setFormData((prev) => ({ ...prev, niche: e.target.value }))}
                              placeholder="e.g. Fitness, Tech Startups, Food..."
                              className="w-full px-3 py-2.5 text-sm rounded-lg bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                            />
                          </div>

                          {/* Platform */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Target Platform</label>
                            <div className="grid grid-cols-5 gap-1.5">
                              {PLATFORMS.map((p) => {
                                const Icon = p.icon
                                const isSelected = formData.platform === p.value
                                return (
                                  <button
                                    key={p.value}
                                    onClick={() => setFormData((prev) => ({ ...prev, platform: p.value }))}
                                    className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border transition-all duration-200 ${isSelected ? 'border-violet-500 bg-violet-500/10 shadow-sm shadow-violet-500/10' : 'border-border bg-secondary/30 hover:border-border hover:bg-secondary/50'}`}
                                    title={p.label}
                                  >
                                    <Icon className={`w-4 h-4 ${isSelected ? p.color : 'text-muted-foreground'}`} />
                                    <span className={`text-[10px] font-medium ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                                      {p.label.replace('Twitter/', '')}
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          {/* Content Type */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Content Type</label>
                            <select
                              value={formData.contentType}
                              onChange={(e) => setFormData((prev) => ({ ...prev, contentType: e.target.value }))}
                              className="w-full px-3 py-2.5 text-sm rounded-lg bg-secondary/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all appearance-none cursor-pointer"
                            >
                              {CONTENT_TYPES.map((ct) => (
                                <option key={ct} value={ct} className="bg-card text-foreground">
                                  {ct}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Tone */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Tone</label>
                            <select
                              value={formData.tone}
                              onChange={(e) => setFormData((prev) => ({ ...prev, tone: e.target.value }))}
                              className="w-full px-3 py-2.5 text-sm rounded-lg bg-secondary/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all appearance-none cursor-pointer"
                            >
                              {TONES.map((t) => (
                                <option key={t} value={t} className="bg-card text-foreground">
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Topic */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">
                              Topic / Trend
                            </label>
                            <textarea
                              value={formData.topic}
                              onChange={(e) => setFormData((prev) => ({ ...prev, topic: e.target.value }))}
                              placeholder="Describe a specific topic, trending subject, or theme you want to create content about..."
                              rows={3}
                              className="w-full px-3 py-2.5 text-sm rounded-lg bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none"
                            />
                          </div>
                        </CardContent>
                        <CardFooter className="flex-col gap-3">
                          <button
                            onClick={handleGenerate}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-medium text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30"
                          >
                            {loading ? (
                              <>
                                <FiRefreshCw className="w-4 h-4 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <FiSend className="w-4 h-4" />
                                Generate Content
                              </>
                            )}
                          </button>
                          {statusMessage && (
                            <p className="text-xs text-muted-foreground text-center">{statusMessage}</p>
                          )}
                        </CardFooter>
                      </Card>
                    </div>

                    {/* Results Area */}
                    <div className="xl:col-span-3">
                      {error && (
                        <Card className="bg-destructive/10 border-destructive/30 mb-5">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <FiAlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-destructive">Generation Failed</p>
                                <p className="text-xs text-destructive/80 mt-1">{error}</p>
                              </div>
                              <button
                                onClick={handleGenerate}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-destructive/20 hover:bg-destructive/30 text-destructive transition-colors"
                              >
                                <FiRefreshCw className="w-3 h-3" />
                                Retry
                              </button>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {loading && <LoadingSkeleton />}

                      {!loading && displayData && <ResultsDisplay data={displayData} />}

                      {!loading && !displayData && !error && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center mb-6 border border-violet-500/20">
                            <FiZap className="w-8 h-8 text-violet-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-foreground mb-2">
                            Ready to Create Viral Content
                          </h3>
                          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
                            Fill in your niche, select a platform, and describe your topic. Our AI will generate complete content strategies including scripts, captions, hashtags, and engagement tips.
                          </p>
                          <div className="flex items-center gap-2 mt-4">
                            <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              Or toggle Sample Data to preview what the AI generates
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                {/* Results Tab */}
                <TabsContent value="results">
                  {loading && <LoadingSkeleton />}

                  {!loading && displayData && (
                    <ScrollArea className="h-[calc(100vh-180px)]">
                      <div className="pr-3">
                        <ResultsDisplay data={displayData} />
                      </div>
                    </ScrollArea>
                  )}

                  {!loading && !displayData && !error && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <FiActivity className="w-12 h-12 text-muted-foreground/30 mb-4" />
                      <p className="text-sm text-muted-foreground">
                        No results yet. Switch to the Generate tab to create content.
                      </p>
                    </div>
                  )}

                  {error && (
                    <Card className="bg-destructive/10 border-destructive/30">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <FiAlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-destructive">Generation Failed</p>
                            <p className="text-xs text-destructive/80 mt-1">{error}</p>
                          </div>
                          <button
                            onClick={handleGenerate}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-destructive/20 hover:bg-destructive/30 text-destructive transition-colors"
                          >
                            <FiRefreshCw className="w-3 h-3" />
                            Retry
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* Agent Status Footer */}
        <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/90 backdrop-blur-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-emerald-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                <span className="text-xs text-muted-foreground">
                  {activeAgentId ? 'Processing' : 'Idle'}
                </span>
              </div>
              <div className="h-3 w-px bg-border" />
              <span className="text-xs text-muted-foreground/70">
                SocialGrowth AI Agent
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground/50 font-mono">
              {AGENT_ID.slice(0, 8)}...
            </span>
          </div>
        </footer>

        {/* Bottom padding for fixed footer */}
        <div className="h-12" />
      </div>
    </ErrorBoundary>
  )
}
