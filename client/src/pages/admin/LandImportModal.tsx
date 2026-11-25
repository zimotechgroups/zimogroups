import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle2, ShieldCheck, Eye } from 'lucide-react';
import type { LandLayoutName, LandAvailabilityStatus } from '../../../../shared/types';
import { LAND_LAYOUT_NAMES } from '../../../../shared/types';
import { landApi } from '../../api/land';
import { Button } from '../../components/common/Button';

export interface LandImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (importedCount: number) => void;
}

interface StagedPlot {
  plotNumber: number;
  totalAreaSqFt: number;
  isPenCircledSold: boolean;
  isUncertain: boolean;
  status: LandAvailabilityStatus;
}

export const LandImportModal: React.FC<LandImportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [layoutName, setLayoutName] = useState<LandLayoutName>('Senthoor Garden');
  const [rawText, setRawText] = useState(
    'Plot 1: 1200\nPlot 2: 1500 (circled)\nPlot 3: 1800\nPlot 4: 2100 (unclear)\nPlot 5: 2400'
  );
  const [stagedPlots, setStagedPlots] = useState<StagedPlot[]>([]);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Parse lines: e.g. "Plot 1: 1200 (circled)" or "1, 1200, sold"
  const handleParseData = () => {
    setError(null);
    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
    const parsed: StagedPlot[] = [];
    const seenPlots = new Set<number>();

    for (const line of lines) {
      // Extract plot number and area
      const numMatch = line.match(/(?:plot|#)?\s*(\d+)/i);
      const areaMatch = line.match(/[:=,\t\s]+(\d+(?:\.\d+)?)/);

      if (!numMatch) continue;
      const plotNum = parseInt(numMatch[1], 10);

      if (seenPlots.has(plotNum)) {
        setError(`Duplicate plot number ${plotNum} detected in your input. Each plot must be unique.`);
        return;
      }
      seenPlots.add(plotNum);

      let area = 1200; // default area if not specified
      if (areaMatch) {
        // Find all numbers in line, first is plot, second is area
        const numbers = line.match(/\d+(?:\.\d+)?/g);
        if (numbers && numbers.length > 1) {
          area = parseFloat(numbers[1]);
        }
      }

      const lower = line.toLowerCase();
      const isSold =
        lower.includes('circled') ||
        lower.includes('circle') ||
        lower.includes('pen') ||
        lower.includes('sold');
      const isUnclear =
        lower.includes('unclear') ||
        lower.includes('doubt') ||
        lower.includes('pending') ||
        lower.includes('check');

      let status: LandAvailabilityStatus = 'Available';
      if (isSold) {
        status = 'Sold';
      } else if (isUnclear) {
        status = 'Pending Verification';
      }

      parsed.push({
        plotNumber: plotNum,
        totalAreaSqFt: area,
        isPenCircledSold: isSold,
        isUncertain: isUnclear,
        status,
      });
    }

    if (parsed.length === 0) {
      setError('Could not extract any valid plot records. Please check the text format.');
      return;
    }

    setStagedPlots(parsed);
    setIsPreviewMode(true);
  };

  const handleToggleSold = (index: number) => {
    const next = [...stagedPlots];
    const item = next[index];
    if (item.status === 'Sold') {
      item.status = 'Available';
      item.isPenCircledSold = false;
    } else {
      item.status = 'Sold';
      item.isPenCircledSold = true;
      item.isUncertain = false;
    }
    setStagedPlots(next);
  };

  const handleToggleUncertain = (index: number) => {
    const next = [...stagedPlots];
    const item = next[index];
    if (item.status === 'Pending Verification') {
      item.status = 'Available';
      item.isUncertain = false;
    } else {
      item.status = 'Pending Verification';
      item.isUncertain = true;
      item.isPenCircledSold = false;
    }
    setStagedPlots(next);
  };

  const handleExecuteImport = async () => {
    setError(null);
    setIsSubmitting(true);

    try {
      const plotsToImport = stagedPlots.map((sp) => ({
        layoutName,
        tamilLayoutName:
          layoutName === 'Senthoor Garden'
            ? 'செந்தூர் கார்டன்'
            : layoutName === 'Sri Vijayashakthi Nagar'
            ? 'ஸ்ரீ விஜயசக்தி நகர்'
            : 'ஓம்சக்தி நகர்',
        plotNumber: String(sp.plotNumber),
        totalAreaSqFt: sp.totalAreaSqFt,
        availabilityStatus: sp.status,
        penMarkingDetected: sp.isPenCircledSold,
        dataVerificationStatus: 'Verified' as const,
        approvalStatus: (sp.status === 'Available' ? 'Approved' : 'Pending') as 'Approved' | 'Pending',
        village:
          layoutName === 'Senthoor Garden'
            ? 'Mayilam'
            : layoutName === 'Sri Vijayashakthi Nagar'
            ? 'Avarakuppam'
            : 'Tindivanam-Kootteripattu Area',
        town: 'Tindivanam',
        taluk: 'Tindivanam',
        district: 'Viluppuram',
        state: 'Tamil Nadu',
        country: 'India',
        pinCode:
          layoutName === 'Senthoor Garden'
            ? '604304'
            : layoutName === 'Sri Vijayashakthi Nagar'
            ? '604001'
            : 'Not Provided',
        surveyNumber: layoutName === 'Senthoor Garden' ? '63/2A2, 63/2B2A' : undefined,
        googleMapsSearchRef:
          layoutName === 'Senthoor Garden'
            ? 'Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu, India'
            : layoutName === 'Sri Vijayashakthi Nagar'
            ? 'Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India'
            : 'Tindivanam to Kootteripattu Road, Tamil Nadu, India',
        propertyDescription: 'Contact ZIMO Estate for the latest property pricing and availability.',
        priceDisplay: 'Contact for Price',
        price: undefined,
      }));

      const res = await landApi.importPlots({
        layoutName,
        plots: plotsToImport,
      });

      if (res.success && res.data) {
        onSuccess(res.data.count);
        onClose();
      } else {
        setError(res.error || 'Failed to complete batch import.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error during batch import.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="land-import-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="land-import-modal-title" className="text-lg font-bold text-slate-900">
              Batch Import Plot Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Import schedule from original layout drawings and confirm pen-circle sold markers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {!isPreviewMode ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Layout Schedule
                </label>
                <select
                  value={layoutName}
                  onChange={(e) => setLayoutName(e.target.value as LandLayoutName)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-bold"
                >
                  {LAND_LAYOUT_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Plot Schedule Data (One line per plot)
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Format: Plot &lt;num&gt;: &lt;area&gt; (circled / unclear)
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Plot 1: 1200&#10;Plot 2: 1500 (circled)&#10;Plot 3: 1800&#10;Plot 4: 2400 (unclear)"
                  className="w-full p-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent resize-none leading-relaxed"
                />
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <span className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  Mandatory Sold Identification Rule:
                </span>
                <p className="leading-relaxed">
                  Pen-circled or oval markings on the layout schedule designate <strong>SOLD</strong> plots. In accordance with strict requirements, sold plots are excluded from public visibility. Unclear entries must remain as <strong>Pending Verification</strong> until verified on-ground.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Verification Preview for {layoutName} ({stagedPlots.length} Plots)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click toggles to adjust sold or pending verification status before final commit.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsPreviewMode(false)}
                  className="text-xs"
                >
                  Edit Input Text
                </Button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[340px] overflow-y-auto">
                <table className="w-full text-left text-xs divide-y divide-slate-200">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 font-bold text-slate-700">Plot #</th>
                      <th className="px-3 py-2 font-bold text-slate-700">Area (sq.ft)</th>
                      <th className="px-3 py-2 font-bold text-slate-700">Status</th>
                      <th className="px-3 py-2 font-bold text-slate-700 text-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stagedPlots.map((sp, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="px-3 py-2 font-mono font-bold text-slate-900">
                          #{sp.plotNumber}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-700">
                          {sp.totalAreaSqFt.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              sp.status === 'Available'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : sp.status === 'Sold'
                                ? 'bg-red-50 text-red-800 border border-red-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {sp.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleSold(idx)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                              sp.status === 'Sold'
                                ? 'bg-red-100 text-red-800 border-red-300'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sp.status === 'Sold' ? 'Sold (Circled)' : 'Mark Sold'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleUncertain(idx)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                              sp.status === 'Pending Verification'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sp.status === 'Pending Verification' ? 'Uncertain' : 'Mark Uncertain'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          {!isPreviewMode ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleParseData}
              className="flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>Preview &amp; Verify Schedule</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleExecuteImport}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Importing Plots...' : `Confirm & Commit (${stagedPlots.length} Plots)`}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandImportModal;
