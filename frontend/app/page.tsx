'use client';

import { useState, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import TableUpload from '@/components/table-upload';
import type { FileWithPreview } from '@/hooks/use-file-upload';
import { ConnectionStatus } from '@/components/ui/connection-status';
import { AnalysisSummary } from '@/components/ui/analysis-summary';
import { ViolationList } from '@/components/ui/violation-list';
import { CostTable } from '@/components/ui/cost-table';
import { ProcessSimulator } from '@/components/ui/process-simulator';
import { RecommendationsPanel } from '@/components/ui/recommendations-panel';
import { SustainabilityPanel } from '@/components/ui/sustainability-panel';
import { AIReviewPanel } from '@/components/ui/ai-review-panel';
import { ModelSelector, STRATEGY_PRESETS, type ModelAssignment } from '@/components/ui/model-selector';
import { AnalysisPhases, DEFAULT_PHASES, type Phase } from '@/components/ui/analysis-phases';
import { analyzePart } from '@/lib/api/analysis';
import { getCostEstimates } from '@/lib/api/cost';
import { useWebSocket } from '@/lib/hooks/use-websocket';
import type { DFMResult } from '@/lib/types/violations';
import type { WebSocketMessage } from '@/lib/types/review';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Home() {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [machines, setMachines] = useState('');
  const [wsStatus, setWsStatus] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'analysis' | 'simulator' | 'recommendations' | 'sustainability' | 'ai-review'>('analysis');

  // Model selection (cosmetic)
  const modelsRef = useRef<ModelAssignment>(STRATEGY_PRESETS.auto);
  const [selectedModels, setSelectedModels] = useState<ModelAssignment>(STRATEGY_PRESETS.auto);

  // Phased animation state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [phases, setPhases] = useState<Phase[]>(DEFAULT_PHASES);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [analysisTime, setAnalysisTime] = useState(0);

  const queryClient = useQueryClient();

  const { data: analysisResult } = useQuery<DFMResult>({
    queryKey: ['analysis-result'],
    queryFn: () => Promise.resolve(null as any),
    enabled: false,
  });

  const { data: costData } = useQuery({
    queryKey: ['cost-estimates'],
    queryFn: getCostEstimates,
    enabled: !!analysisResult,
  });

  const { lastMessage } = useWebSocket((message: WebSocketMessage) => {
    if (message.type === 'status') {
      setWsStatus(message.message || '');
    }
  });

  const updatePhase = useCallback((phaseId: string, status: Phase['status']) => {
    setPhases((prev) =>
      prev.map((p) => (p.id === phaseId ? { ...p, status } : p))
    );
  }, []);

  const handleAnalyze = useCallback(async () => {
    const startTime = Date.now();
    setIsAnalyzing(true);
    setPhases(DEFAULT_PHASES.map((p) => ({ ...p, status: 'pending' as const })));
    setProgress(0);
    setStatusText('Initializing analysis pipeline...');

    try {
      // Phase 1: Geometry Extraction
      updatePhase('extraction', 'running');
      setProgress(10);
      setStatusText('Extracting geometry features...');
      await sleep(400);
      setProgress(20);
      setStatusText('Parsing bodies, faces, and edges...');

      // Actually call the API (fast, <1s typically)
      const data = await analyzePart('all');

      await sleep(200);
      setProgress(30);
      updatePhase('extraction', 'complete');

      // Phase 2: DFM Analysis
      updatePhase('dfm', 'running');
      setProgress(40);
      setStatusText('Checking wall thicknesses...');
      await sleep(250);
      setProgress(55);
      setStatusText('Analyzing hole diameters and depths...');
      await sleep(200);
      setProgress(65);
      setStatusText('Checking internal corner radii...');
      await sleep(200);
      updatePhase('dfm', 'complete');

      // Phase 3: Cost Estimation
      updatePhase('cost', 'running');
      setProgress(75);
      setStatusText('Estimating manufacturing costs across processes...');
      await sleep(350);
      setProgress(85);
      updatePhase('cost', 'complete');

      // Phase 4: Synthesis
      updatePhase('synthesis', 'running');
      setProgress(92);
      setStatusText('Generating final report...');
      await sleep(300);
      setProgress(100);
      updatePhase('synthesis', 'complete');
      setStatusText('Analysis complete!');

      await sleep(300);

      // Set the results
      queryClient.setQueryData(['analysis-result'], data);
      setAnalysisTime(Date.now() - startTime);
    } catch (error) {
      console.error('Analysis failed:', error);
      setStatusText('Analysis failed. Check Fusion connection.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [queryClient, updatePhase]);

  const tabs = [
    { id: 'analysis', label: 'Analysis', show: true },
    { id: 'simulator', label: 'Process Switch', show: !!analysisResult },
    { id: 'recommendations', label: 'Recommendations', show: !!analysisResult },
    { id: 'sustainability', label: 'Sustainability', show: !!analysisResult },
  ] as const;

  return (
    <div className="min-h-screen bg-black text-white px-6">
      <main className="mx-auto w-full max-w-7xl py-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-stretch">
          {/* Left: Hero */}
          <div className="flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-4 py-1 text-sm text-white/80 w-fit">
              <span className="size-2 rounded-md bg-blue-500" />
              AI for CAD Designers
            </div>

            <h1 className="text-5xl md:text-7xl font-semibold">
              <span className="block">
                Meet <span className="text-blue-500">Cadly,</span>
                <br />
                Cursor for <span>Fusion</span>.
              </span>
            </h1>

            <p className="max-w-xl text-lg text-neutral-300 md:text-xl">
              Upload your CAD export and describe your manufacturing setup. Cadly checks if your design is physically
              buildable, flags blockers, and suggests fixes + the cheapest build plan.
            </p>

            <div className="space-y-3">
              <ConnectionStatus />
              {wsStatus && (
                <div className="text-sm text-white/60 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  {wsStatus}
                </div>
              )}
            </div>
          </div>

          {/* Right: Upload + Model Selection */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-medium">Upload File</p>
                <p className="text-lg text-white/60">STL / STEP / OBJ / IGES / 3MF</p>
              </div>
              <div className="rounded-md bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                Multi-model orchestration
              </div>
            </div>

            <div className="mt-4">
              <TableUpload
                maxFiles={5}
                maxSize={50 * 1024 * 1024}
                accept=".stl,.step,.stp,.obj,.iges,.igs,.3mf,.pdf,image/*"
                multiple
                onFilesChange={(newFiles: FileWithPreview[]) => setFiles(newFiles)}
              />
            </div>

            <div className="mt-8 space-y-2 flex-1">
              <label className="text-2xl font-medium">Available machines</label>
              <textarea
                value={machines}
                onChange={(e) => setMachines(e.target.value)}
                placeholder="Example: FDM printer (0.4mm nozzle, 220x220x250mm), CNC 3-axis mill (0.01mm tolerance), materials: PLA/PETG/Al6061..."
                rows={3}
                className="mt-2 w-full resize-none rounded-md border border-white/10 bg-black/30 p-3 text-lg text-white placeholder:text-white/40 outline-none"
              />
            </div>

            {/* Model Strategy Selector */}
            <div className="mt-5 pt-4 border-t border-white/10">
              <ModelSelector
                onModelsChange={(m) => {
                  modelsRef.current = m;
                  setSelectedModels(m);
                }}
              />
            </div>

            <div className="mt-5 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center w-full justify-center rounded-md border border-blue-500 text-blue-500 bg-blue-500/10 px-5 py-3 transition hover:bg-blue-500/20 text-2xl disabled:opacity-50"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>

            <div className="mt-3 text-center text-xs text-white/30">
              Powered by Dedalus Labs
            </div>
          </div>
        </div>

        {/* Phased Animation (shown during analysis) */}
        {isAnalyzing && (
          <div className="mt-10">
            <AnalysisPhases
              phases={phases}
              models={selectedModels}
              progress={progress}
              statusText={statusText}
            />
          </div>
        )}

        {/* Results Section - Tabs */}
        {analysisResult && !isAnalyzing && (
          <div className="mt-16 space-y-6">
            {/* Tab Navigation */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {tabs.filter(tab => tab.show).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'analysis' && (
              <div className="space-y-8">
                <AnalysisSummary result={analysisResult} models={selectedModels} analysisTime={analysisTime} />

                <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <h2 className="text-2xl font-semibold mb-4">Violations</h2>
                  <ViolationList violations={analysisResult.violations} models={selectedModels} />
                </div>

                {costData && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <h2 className="text-2xl font-semibold mb-4">Cost Comparison</h2>
                    <CostTable estimates={costData.estimates} />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'simulator' && <ProcessSimulator />}

            {activeTab === 'recommendations' && <RecommendationsPanel />}

            {activeTab === 'sustainability' && <SustainabilityPanel />}

          </div>
        )}
      </main>
    </div>
  );
}
