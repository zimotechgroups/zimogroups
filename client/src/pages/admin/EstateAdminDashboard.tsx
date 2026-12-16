import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/admin';
import type { DashboardSummaryData, AdminPropertyEnquiry } from '../../api/admin';
import type { PropertyListing, AuditLogEntry, PropertyPublishStatus, PropertyLifecycleStatus } from '../../../../shared/types';
import { ALLOWED_ESTATE_LOCATIONS, PROPERTY_CATEGORIES, PROPERTY_LIFECYCLE_STATUSES } from '../../../../shared/types';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { SEO } from '../../components/common/SEO';
import { PropertyFormModal } from './PropertyFormModal';
import { ArchiveConfirmModal } from './ArchiveConfirmModal';
import { LandPlotFormModal } from './LandPlotFormModal';
import { LandImportModal } from './LandImportModal';
import type {
  LandPlot,
  LandEnquiryRecord,
  LandAvailabilityStatus,
  LandLayoutName,
} from '../../../../shared/types';
import { LAND_LAYOUT_NAMES, LAND_AVAILABILITY_STATUSES } from '../../../../shared/types';
import { landApi, type LandAnalytics } from '../../api/land';
import {
  Trash2,
  Edit3,
  Plus,
  UploadCloud,
  ExternalLink,
} from 'lucide-react';

type ActiveTab = 'overview' | 'properties' | 'land' | 'enquiries' | 'audit';

export const EstateAdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // Summary State
  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  // Properties State
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [propertyTotal, setPropertyTotal] = useState(0);
  const [propertyPage, setPropertyPage] = useState(1);
  const [propertyTotalPages, setPropertyTotalPages] = useState(1);
  const [propertySearch, setPropertySearch] = useState('');
  const [propertyLocation, setPropertyLocation] = useState('All');
  const [propertyCategory, setPropertyCategory] = useState('All');
  const [propertyStatus, setPropertyStatus] = useState('All');
  const [isLoadingProperties, setIsLoadingProperties] = useState(false);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyListing | null>(null);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [archivingProperty, setArchivingProperty] = useState<PropertyListing | null>(null);

  // Enquiries State
  const [enquiries, setEnquiries] = useState<AdminPropertyEnquiry[]>([]);
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('All');
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState(false);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditTypeFilter, setAuditTypeFilter] = useState('All');
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // Land Plots & Layouts State
  const [landAnalytics, setLandAnalytics] = useState<LandAnalytics | null>(null);
  const [landPlots, setLandPlots] = useState<LandPlot[]>([]);
  const [landTotal, setLandTotal] = useState(0);
  const [landSearch, setLandSearch] = useState('');
  const [landLayoutFilter, setLandLayoutFilter] = useState('All');
  const [landStatusFilter, setLandStatusFilter] = useState('All');
  const [isLoadingLand, setIsLoadingLand] = useState(false);
  const [landSubTab, setLandSubTab] = useState<'inventory' | 'enquiries'>('inventory');

  // Land Modals
  const [isLandFormModalOpen, setIsLandFormModalOpen] = useState(false);
  const [editingLandPlot, setEditingLandPlot] = useState<LandPlot | null>(null);
  const [isLandImportModalOpen, setIsLandImportModalOpen] = useState(false);
  const [deletingLandPlot, setDeletingLandPlot] = useState<LandPlot | null>(null);

  // Land Enquiries
  const [landEnquiries, setLandEnquiries] = useState<LandEnquiryRecord[]>([]);
  const [isLoadingLandEnquiries, setIsLoadingLandEnquiries] = useState(false);

  // Feedback Banner
  const [bannerMessage, setBannerMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showBanner = (text: string, type: 'success' | 'error' = 'success') => {
    setBannerMessage({ text, type });
    setTimeout(() => setBannerMessage(null), 5000);
  };

  // 1. Fetch Dashboard Summary
  const fetchSummary = useCallback(async () => {
    setIsLoadingSummary(true);
    try {
      const res = await adminApi.getDashboardSummary();
      if (res.success && res.data) {
        setSummary(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard summary', err);
    } finally {
      setIsLoadingSummary(false);
    }
  }, []);

  // 2. Fetch Properties
  const fetchProperties = useCallback(async () => {
    setIsLoadingProperties(true);
    try {
      const res = await adminApi.getProperties({
        search: propertySearch,
        location: propertyLocation === 'All' ? undefined : propertyLocation,
        category: propertyCategory === 'All' ? undefined : propertyCategory,
        status: propertyStatus === 'All' ? undefined : propertyStatus,
        page: propertyPage,
        limit: 10,
      });

      if (res.success && res.data) {
        setProperties(res.data.properties);
        setPropertyTotal(res.data.total);
        setPropertyTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch properties', err);
    } finally {
      setIsLoadingProperties(false);
    }
  }, [propertySearch, propertyLocation, propertyCategory, propertyStatus, propertyPage]);

  // 3. Fetch Enquiries
  const fetchEnquiries = useCallback(async () => {
    setIsLoadingEnquiries(true);
    try {
      const res = await adminApi.getEnquiries({
        search: enquirySearch,
        status: enquiryStatusFilter === 'All' ? undefined : enquiryStatusFilter,
      });
      if (res.success && res.data) {
        setEnquiries(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch enquiries', err);
    } finally {
      setIsLoadingEnquiries(false);
    }
  }, [enquirySearch, enquiryStatusFilter]);

  // 4. Fetch Audit Logs
  const fetchAuditLogs = useCallback(async () => {
    setIsLoadingAudit(true);
    try {
      const res = await adminApi.getAuditLogs({
        query: auditSearch || undefined,
        entityType: auditTypeFilter === 'All' ? undefined : auditTypeFilter,
      });
      if (res.success && res.data) {
        setAuditLogs(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch audit logs', err);
    } finally {
      setIsLoadingAudit(false);
    }
  }, [auditSearch, auditTypeFilter]);

  // 5. Fetch Land Analytics
  const fetchLandAnalytics = useCallback(async () => {
    try {
      const res = await landApi.getAnalytics();
      if (res.success && res.data) {
        setLandAnalytics(res.data);
      }
    } catch (err) {
      console.error('Failed to load land analytics', err);
    }
  }, []);

  // 6. Fetch Land Plots
  const fetchLandPlots = useCallback(async () => {
    setIsLoadingLand(true);
    try {
      const res = await landApi.getAdminPlots({
        layoutName: landLayoutFilter === 'All' ? undefined : (landLayoutFilter as LandLayoutName),
        status: landStatusFilter === 'All' ? undefined : (landStatusFilter as LandAvailabilityStatus),
        search: landSearch.trim() || undefined,
        limit: 200,
      });
      if (res.success && res.data) {
        setLandPlots(res.data.plots);
        setLandTotal(res.data.total);
      }
    } catch (err) {
      console.error('Failed to load land plots', err);
    } finally {
      setIsLoadingLand(false);
    }
  }, [landLayoutFilter, landStatusFilter, landSearch]);

  // 7. Fetch Land Enquiries
  const fetchLandEnquiries = useCallback(async () => {
    setIsLoadingLandEnquiries(true);
    try {
      const res = await landApi.getEnquiries();
      if (res.success && res.data) {
        setLandEnquiries(res.data.enquiries);
      }
    } catch (err) {
      console.error('Failed to load land enquiries', err);
    } finally {
      setIsLoadingLandEnquiries(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  // Load active tab data
  useEffect(() => {
    if (activeTab === 'overview') fetchSummary();
    if (activeTab === 'properties') fetchProperties();
    if (activeTab === 'land') {
      fetchLandAnalytics();
      fetchLandPlots();
      fetchLandEnquiries();
    }
    if (activeTab === 'enquiries') fetchEnquiries();
    if (activeTab === 'audit') fetchAuditLogs();
  }, [activeTab, fetchSummary, fetchProperties, fetchLandAnalytics, fetchLandPlots, fetchLandEnquiries, fetchEnquiries, fetchAuditLogs]);

  // Handle Land Status Change
  const handleLandStatusUpdate = async (plotId: string, newStatus: LandAvailabilityStatus) => {
    try {
      const res = await landApi.updatePlotStatus(plotId, newStatus);
      if (res.success) {
        showBanner(`Plot status updated to ${newStatus}.${newStatus === 'Sold' ? ' It is now immediately excluded from the public website.' : ''}`);
        fetchLandPlots();
        fetchLandAnalytics();
      } else {
        showBanner(res.error || 'Failed to update plot status.', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Land status update error';
      showBanner(msg, 'error');
    }
  };

  // Handle Land Delete
  const handleConfirmDeleteLandPlot = async () => {
    if (!deletingLandPlot) return;
    try {
      const res = await landApi.deletePlot(deletingLandPlot.id);
      if (res.success) {
        showBanner(`Plot #${deletingLandPlot.plotNumber} in ${deletingLandPlot.layoutName} has been deleted.`);
        setDeletingLandPlot(null);
        fetchLandPlots();
        fetchLandAnalytics();
      } else {
        showBanner(res.error || 'Failed to delete land plot.', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete land plot error';
      showBanner(msg, 'error');
    }
  };

  // Handle Quick Status Toggle
  const handleTogglePublish = async (prop: PropertyListing) => {
    const nextStatus: PropertyPublishStatus = prop.status === 'published' ? 'draft' : 'published';
    try {
      const res = await adminApi.updatePropertyStatus(prop.id, { status: nextStatus });
      if (res.success) {
        showBanner(`Property ${prop.id} status updated to ${nextStatus}.`);
        fetchProperties();
        fetchSummary();
      } else {
        showBanner(res.error || 'Failed to update property status.', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Status update error';
      showBanner(msg, 'error');
    }
  };

  // Handle Lifecycle Status Change
  const handleLifecycleChange = async (propId: string, lifecycleStatus: PropertyLifecycleStatus) => {
    try {
      const res = await adminApi.updatePropertyStatus(propId, { lifecycleStatus });
      if (res.success) {
        showBanner(`Property ${propId} lifecycle marked as ${lifecycleStatus}.`);
        fetchProperties();
        fetchSummary();
      } else {
        showBanner(res.error || 'Failed to update lifecycle status.', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lifecycle change error';
      showBanner(msg, 'error');
    }
  };

  // Handle Enquiry Status Change
  const handleEnquiryStatusChange = async (
    enquiryId: string,
    newStatus: 'Received' | 'Reviewed' | 'Contacted' | 'Closed'
  ) => {
    try {
      const res = await adminApi.updateEnquiryStatus(enquiryId, newStatus);
      if (res.success) {
        showBanner(`Enquiry ${enquiryId} updated to ${newStatus}.`);
        fetchEnquiries();
        fetchSummary();
      } else {
        showBanner(res.error || 'Failed to update enquiry status.', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Enquiry status update error';
      showBanner(msg, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <SEO title="Estate Administration Dashboard | ZIMO Groups" noIndex={true} />
      {/* Top Banner Navigation */}
      <div className="bg-primary text-white border-b border-primary-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-16 py-2.5">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
              <span className="font-heading font-bold text-base sm:text-lg tracking-tight">ZIMO Estate Admin</span>
              <span className="bg-primary-700 text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full font-mono text-primary-200">
                Authorized Console
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {(user?.role === 'superadmin' || user?.role === 'super_admin' || user?.role === 'hr_admin') && (
                <Link
                  to="/admin/networks"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold text-purple-200 bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/30 transition-colors whitespace-nowrap"
                  title="Switch to ZIMO Networks Admin Portal"
                >
                  <span className="md:hidden">Networks →</span>
                  <span className="hidden md:inline">Networks Admin Portal →</span>
                </Link>
              )}
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold leading-tight">{user?.name || user?.email}</p>
                <p className="text-[11px] text-primary-200 uppercase font-mono">{user?.role}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-white hover:bg-primary-700 border border-primary-600"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Controls */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-6 overflow-x-auto py-2" aria-label="Admin Tabs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview &amp; Analytics
            </button>
            <button
              onClick={() => setActiveTab('properties')}
              className={`py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'properties'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Property Listings
            </button>
            <button
              onClick={() => setActiveTab('land')}
              className={`py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                activeTab === 'land'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>Land Plots &amp; Layouts</span>
              {landAnalytics?.kpis?.availablePlots !== undefined && (
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {landAnalytics.kpis.availablePlots} Avail
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('enquiries')}
              className={`py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'enquiries'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Customer Enquiries
              {summary?.enquiries?.pending ? (
                <span className="ml-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {summary.enquiries.pending}
                </span>
              ) : null}
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'audit'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Audit Trail
            </button>
          </nav>
        </div>
      </div>

      {/* Notification Toast */}
      {bannerMessage && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div
            role="status"
            className={`p-4 rounded-md text-sm shadow-sm flex items-center justify-between ${
              bannerMessage.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}
          >
            <span>{bannerMessage.text}</span>
            <button
              onClick={() => setBannerMessage(null)}
              className="text-xs font-bold uppercase underline ml-4 opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Body Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* ============================================================== */}
        {/* TAB 1: OVERVIEW & ANALYTICS                                   */}
        {/* ============================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">Portfolio Overview</h1>
                <p className="text-xs text-gray-500">
                  Estate metrics strictly restricted to Viluppuram, Panruti, and Cuddalore
                </p>
              </div>
              <Button variant="primary" onClick={() => { setEditingProperty(null); setIsFormModalOpen(true); }}>
                + Add New Property
              </Button>
            </div>

            {isLoadingSummary ? (
              <div className="py-16"><LoadingState message="Aggregating estate portfolio statistics..." /></div>
            ) : summary ? (
              <>
                {/* Key Numbers Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-2xs">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Total Listings</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{summary.properties.total}</p>
                    <p className="text-xs text-gray-600 mt-1">Managed assets</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-green-200 shadow-2xs bg-green-50/20">
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Published (Live)</p>
                    <p className="text-2xl font-bold text-green-900 mt-1">{summary.properties.published}</p>
                    <p className="text-xs text-green-700 mt-1">Visible to buyers</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-amber-200 shadow-2xs bg-amber-50/20">
                    <p className="text-xs font-medium text-amber-800 uppercase tracking-wider">Drafts</p>
                    <p className="text-2xl font-bold text-amber-900 mt-1">{summary.properties.drafts}</p>
                    <p className="text-xs text-amber-800 mt-1">Pending publication</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-2xs">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Archived</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{summary.properties.archived}</p>
                    <p className="text-xs text-gray-600 mt-1">Soft deleted records</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-primary-200 shadow-2xs bg-primary-50/20 col-span-2 lg:col-span-1">
                    <p className="text-xs font-medium text-primary-800 uppercase tracking-wider">Pending Enquiries</p>
                    <p className="text-2xl font-bold text-primary-900 mt-1">{summary.enquiries.pending}</p>
                    <p className="text-xs text-primary-700 mt-1">Total {summary.enquiries.total} enquiries</p>
                  </div>
                </div>

                {/* Distributions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Approved Jurisdiction Distribution */}
                  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-2xs">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-bold text-gray-900">Approved Service Locations</h2>
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono">Tamil Nadu</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">
                      Enforced boundary: Only properties within Viluppuram, Panruti, and Cuddalore are permitted.
                    </p>
                    <div className="space-y-3">
                      {ALLOWED_ESTATE_LOCATIONS.map((loc) => {
                        const count = summary.properties.byLocation[loc] || 0;
                        const pct = summary.properties.total > 0 ? Math.round((count / summary.properties.total) * 100) : 0;
                        return (
                          <div key={loc} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-gray-700">{loc}</span>
                              <span className="text-gray-900 font-bold">{count} ({pct}%)</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                              <div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lifecycle Distribution */}
                  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-2xs">
                    <h2 className="text-base font-bold text-gray-900 mb-2">Deal Lifecycle Breakdown</h2>
                    <p className="text-xs text-gray-500 mb-4">
                      Asset status across acquisition, negotiation, and closing stages.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {PROPERTY_LIFECYCLE_STATUSES.map((ls) => {
                        const count = summary.properties.byLifecycle[ls] || 0;
                        return (
                          <div key={ls} className="p-3 bg-gray-50 rounded border border-gray-200">
                            <p className="text-xs text-gray-500 uppercase">{ls}</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{count}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">No portfolio analytics available.</p>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: PROPERTY LISTINGS MANAGEMENT                            */}
        {/* ============================================================== */}
        {activeTab === 'properties' && (
          <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">Property Listings Registry</h1>
                <p className="text-xs text-gray-500">
                  Manage live listings, drafts, lifecycle stages, and archived records.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => {
                  setEditingProperty(null);
                  setIsFormModalOpen(true);
                }}
              >
                + Add New Property
              </Button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-2xs space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search by title or ID..."
                  value={propertySearch}
                  onChange={(e) => {
                    setPropertySearch(e.target.value);
                    setPropertyPage(1);
                  }}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary"
                />
              </div>

              {/* Location Filter */}
              <div>
                <select
                  value={propertyLocation}
                  onChange={(e) => {
                    setPropertyLocation(e.target.value);
                    setPropertyPage(1);
                  }}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white"
                >
                  <option value="All">All Approved Cities</option>
                  {ALLOWED_ESTATE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <select
                  value={propertyCategory}
                  onChange={(e) => {
                    setPropertyCategory(e.target.value);
                    setPropertyPage(1);
                  }}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white"
                >
                  <option value="All">All Categories</option>
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={propertyStatus}
                  onChange={(e) => {
                    setPropertyStatus(e.target.value);
                    setPropertyPage(1);
                  }}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived (Soft Deleted)</option>
                </select>
              </div>

              {(propertySearch || propertyLocation !== 'All' || propertyCategory !== 'All' || propertyStatus !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setPropertySearch('');
                    setPropertyLocation('All');
                    setPropertyCategory('All');
                    setPropertyStatus('All');
                    setPropertyPage(1);
                  }}
                  className="text-xs text-primary hover:underline font-medium px-2 py-1"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Properties Table / List */}
            {isLoadingProperties ? (
              <div className="py-20"><LoadingState message="Loading property listings..." /></div>
            ) : properties.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-lg border border-gray-200">
                <p className="text-gray-500 text-sm">No properties found matching your criteria.</p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold">
                      <tr>
                        <th scope="col" className="px-4 py-3">Property</th>
                        <th scope="col" className="px-4 py-3">Location</th>
                        <th scope="col" className="px-4 py-3">Category &amp; Type</th>
                        <th scope="col" className="px-4 py-3">Area &amp; Price</th>
                        <th scope="col" className="px-4 py-3">Publish Status</th>
                        <th scope="col" className="px-4 py-3">Lifecycle</th>
                        <th scope="col" className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {properties.map((prop) => (
                        <tr key={prop.id} className="hover:bg-gray-50/70 transition-colors">
                          {/* Property Thumbnail & Title */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={prop.mainImage}
                                alt={prop.title}
                                className="w-12 h-10 object-cover rounded bg-gray-100 flex-shrink-0"
                              />
                              <div>
                                <p className="font-bold text-gray-900 line-clamp-1">{prop.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '')}</p>
                                <p className="text-[11px] font-mono text-gray-500">{prop.id.replace(/^(?:DEMO|TEST)-/, '')}</p>
                              </div>
                            </div>
                          </td>

                          {/* Location */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="font-semibold text-gray-800">{prop.location}</span>
                            <span className="block text-[10px] text-gray-600">Tamil Nadu</span>
                          </td>

                          {/* Category & Type */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-gray-800">{prop.category}</span>
                            <span className="block text-[10px] text-gray-500">{prop.transactionType}</span>
                          </td>

                          {/* Area & Price */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-gray-900 font-medium">{prop.landArea} {prop.areaUnit}</span>
                            <span className="block text-[10px] text-gray-500 font-mono">
                              {prop.priceDisplay || (prop.price ? `₹${prop.price.toLocaleString('en-IN')}` : 'Price on Request')}
                            </span>
                          </td>

                          {/* Publish Status Badge */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                                prop.status === 'published'
                                  ? 'bg-green-100 text-green-800'
                                  : prop.status === 'draft'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {prop.status}
                            </span>
                          </td>

                          {/* Lifecycle Status Selector */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <select
                              value={prop.lifecycleStatus || 'Available'}
                              onChange={(e) => handleLifecycleChange(prop.id, e.target.value as PropertyLifecycleStatus)}
                              className="text-xs border border-gray-200 rounded px-2 py-1 bg-white font-medium text-gray-700 focus:ring-primary focus:border-primary"
                            >
                              {PROPERTY_LIFECYCLE_STATUSES.map((ls) => (
                                <option key={ls} value={ls}>{ls}</option>
                              ))}
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3 whitespace-nowrap text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProperty(prop);
                                setIsFormModalOpen(true);
                              }}
                              className="text-xs text-primary hover:underline font-medium"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleTogglePublish(prop)}
                              className="text-xs text-gray-600 hover:text-gray-900 font-medium"
                            >
                              {prop.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>

                            {prop.status !== 'archived' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setArchivingProperty(prop);
                                  setIsArchiveModalOpen(true);
                                }}
                                className="text-xs text-red-600 hover:underline font-medium"
                              >
                                Archive
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
                  <span className="text-gray-600">
                    Showing <strong>{properties.length}</strong> of <strong>{propertyTotal}</strong> properties (Page {propertyPage} of {propertyTotalPages})
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={propertyPage <= 1}
                      onClick={() => setPropertyPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={propertyPage >= propertyTotalPages}
                      onClick={() => setPropertyPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB: RESIDENTIAL LAND MANAGEMENT & 3 LAYOUT SCHEDULES          */}
        {/* ============================================================== */}
        {activeTab === 'land' && (
          <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">
                  Residential Land Management
                </h1>
                <p className="text-xs text-gray-500">
                  Layout plots across Senthoor Garden, Sri Vijayashakthi Nagar &amp; Om Sakthi Nagar. Sold plots (pen-circled on layout) are strictly excluded from the public website.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/estate/land-plots"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Public View</span>
                </a>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsLandImportModalOpen(true)}
                  className="flex items-center gap-1.5"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Batch Import Schedule</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setEditingLandPlot(null);
                    setIsLandFormModalOpen(true);
                  }}
                  className="flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add New Plot</span>
                </Button>
              </div>
            </div>

            {/* KPI Cards Grid */}
            {landAnalytics?.kpis && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Total Plots
                  </span>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {landAnalytics.kpis.totalPlots}
                  </p>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Across 3 Layouts</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-2xs bg-emerald-50/20">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Available (Live)
                  </span>
                  <p className="text-2xl font-black text-emerald-700 mt-1">
                    {landAnalytics.kpis.availablePlots}
                  </p>
                  <span className="text-[10px] text-emerald-600 mt-0.5 block">Published Publicly</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-red-200 shadow-2xs bg-red-50/20">
                  <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider block">
                    Sold (Circled)
                  </span>
                  <p className="text-2xl font-black text-red-700 mt-1">
                    {landAnalytics.kpis.soldPlots}
                  </p>
                  <span className="text-[10px] text-red-600 mt-0.5 block">Never Shown Publicly</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs bg-amber-50/20">
                  <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
                    Pending Verif.
                  </span>
                  <p className="text-2xl font-black text-amber-700 mt-1">
                    {landAnalytics.kpis.pendingVerificationPlots}
                  </p>
                  <span className="text-[10px] text-amber-600 mt-0.5 block">Unclear Markings</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Unpublished
                  </span>
                  <p className="text-2xl font-black text-slate-700 mt-1">
                    {landAnalytics.kpis.unpublishedPlots}
                  </p>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Admin Staged</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-brand-violet-border/40 shadow-2xs bg-purple-50/20">
                  <span className="text-[11px] font-bold text-brand-violet uppercase tracking-wider block">
                    Land Enquiries
                  </span>
                  <p className="text-2xl font-black text-brand-violet mt-1">
                    {landAnalytics.kpis.totalEnquiries}
                  </p>
                  <span className="text-[10px] text-purple-600 mt-0.5 block">Buyer Inquiries</span>
                </div>
              </div>
            )}

            {/* Visual Analytics & Layout-wise Distribution */}
            {landAnalytics && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Visual Chart 1: Availability Status Split */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Plot Availability Ratio
                  </h3>
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                      <div
                        style={{
                          width: `${(landAnalytics.kpis.availablePlots / (landAnalytics.kpis.totalPlots || 1)) * 100}%`,
                        }}
                        className="bg-emerald-500 h-full"
                        title={`Available: ${landAnalytics.kpis.availablePlots}`}
                      />
                      <div
                        style={{
                          width: `${(landAnalytics.kpis.soldPlots / (landAnalytics.kpis.totalPlots || 1)) * 100}%`,
                        }}
                        className="bg-red-500 h-full"
                        title={`Sold: ${landAnalytics.kpis.soldPlots}`}
                      />
                      <div
                        style={{
                          width: `${(landAnalytics.kpis.pendingVerificationPlots / (landAnalytics.kpis.totalPlots || 1)) * 100}%`,
                        }}
                        className="bg-amber-400 h-full"
                        title={`Pending: ${landAnalytics.kpis.pendingVerificationPlots}`}
                      />
                      <div
                        style={{
                          width: `${(landAnalytics.kpis.unpublishedPlots / (landAnalytics.kpis.totalPlots || 1)) * 100}%`,
                        }}
                        className="bg-slate-400 h-full"
                        title={`Unpublished: ${landAnalytics.kpis.unpublishedPlots}`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5 text-emerald-800">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <span>Available: {landAnalytics.kpis.availablePlots} ({Math.round((landAnalytics.kpis.availablePlots / (landAnalytics.kpis.totalPlots || 1)) * 100)}%)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-red-800">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span>Sold: {landAnalytics.kpis.soldPlots} ({Math.round((landAnalytics.kpis.soldPlots / (landAnalytics.kpis.totalPlots || 1)) * 100)}%)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-800">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span>Pending: {landAnalytics.kpis.pendingVerificationPlots}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        <span>Unpublished: {landAnalytics.kpis.unpublishedPlots}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Chart 2: Layout-wise Distribution */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Layout Inventory Breakdown
                  </h3>
                  <div className="space-y-3">
                    {landAnalytics.layoutSummary.map((stats) => (
                      <div key={stats.layoutName} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800">{stats.layoutName}</span>
                          <span className="text-slate-500 font-mono">
                            {stats.available} Avail / {stats.total} Total
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div
                            style={{
                              width: `${(stats.available / (stats.total || 1)) * 100}%`,
                            }}
                            className="bg-emerald-500 h-full"
                          />
                          <div
                            style={{
                              width: `${(stats.sold / (stats.total || 1)) * 100}%`,
                            }}
                            className="bg-red-400 h-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visual Chart 3: Area Distribution */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Available Area Distribution (sq.ft)
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {landAnalytics.areaDistribution.map((item) => (
                      <div key={item.range} className="flex items-center justify-between">
                        <span className="text-slate-600 font-medium">{item.range}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              style={{
                                width: `${Math.min(100, (item.count / (landAnalytics.kpis.availablePlots || 1)) * 100)}%`,
                              }}
                              className="bg-brand-violet h-full"
                            />
                          </div>
                          <span className="font-bold text-slate-900 font-mono w-6 text-right">
                            {item.count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab Navigation */}
            <div className="border-b border-slate-200">
              <nav className="flex space-x-6 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLandSubTab('inventory')}
                  className={`pb-2.5 border-b-2 transition-colors ${
                    landSubTab === 'inventory'
                      ? 'border-brand-violet text-brand-violet'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Plot Inventory Table ({landTotal})
                </button>
                <button
                  type="button"
                  onClick={() => setLandSubTab('enquiries')}
                  className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
                    landSubTab === 'enquiries'
                      ? 'border-brand-violet text-brand-violet'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>Customer Enquiries</span>
                  <span className="bg-purple-100 text-brand-violet px-2 py-0.5 rounded-full text-[10px]">
                    {landEnquiries.length}
                  </span>
                </button>
              </nav>
            </div>

            {/* Sub-tab 1: Inventory Table & Filters */}
            {landSubTab === 'inventory' && (
              <div className="space-y-4">
                {/* Filter Controls */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row gap-3 w-full min-w-0">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      placeholder="Search plot number, address, survey number, or dimensions..."
                      value={landSearch}
                      onChange={(e) => setLandSearch(e.target.value)}
                      className="w-full min-h-[38px] px-3 py-1.5 border border-slate-300 rounded text-xs shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                    />
                  </div>

                  <div className="w-full sm:w-auto min-w-0">
                    <select
                      value={landLayoutFilter}
                      onChange={(e) => setLandLayoutFilter(e.target.value)}
                      className="w-full sm:w-auto max-w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded text-xs shadow-2xs focus:ring-brand-violet focus:border-brand-violet bg-white font-medium"
                    >
                      <option value="All">All Layouts</option>
                      {LAND_LAYOUT_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full sm:w-auto min-w-0">
                    <select
                      value={landStatusFilter}
                      onChange={(e) => setLandStatusFilter(e.target.value)}
                      className="w-full sm:w-auto max-w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded text-xs shadow-2xs focus:ring-brand-violet focus:border-brand-violet bg-white font-medium"
                    >
                      <option value="All">All Statuses</option>
                      {LAND_AVAILABILITY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Plots Table */}
                {isLoadingLand ? (
                  <div className="py-20">
                    <LoadingState message="Fetching land plots inventory..." />
                  </div>
                ) : landPlots.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-sm">No land plots found matching the active filters.</p>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs divide-y divide-slate-200">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="px-4 py-3">Layout &amp; Plot #</th>
                            <th className="px-4 py-3">Area &amp; Dimensions</th>
                            <th className="px-4 py-3">Blueprint &amp; Verification</th>
                            <th className="px-4 py-3">Survey &amp; Location</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Status &amp; Approval</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {landPlots.map((plot) => (
                            <tr key={plot.id} className="hover:bg-slate-50/60 transition-colors">
                              {/* Layout & Plot */}
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <span>{plot.layoutName}</span>
                                  <span className="font-mono text-brand-violet bg-purple-50 px-1.5 py-0.5 rounded text-[11px] border border-purple-100">
                                    #{plot.plotNumber}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">{plot.id}</span>
                              </td>

                              {/* Area */}
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-800">
                                  {plot.totalAreaSqFt.toLocaleString('en-IN')} sq.ft
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {plot.plotLength && plot.plotWidth
                                    ? `${plot.plotLength} x ${plot.plotWidth} ft`
                                    : 'Dimensions N/A'}
                                </div>
                              </td>

                              {/* Blueprint & Verification */}
                              <td className="px-4 py-3">
                                <div className="flex flex-col gap-1">
                                  {plot.penMarkingDetected || plot.availabilityStatus === 'Sold' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded w-fit">
                                      Pen Marking (SOLD)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded w-fit">
                                      Clean (Unmarked)
                                    </span>
                                  )}
                                  {plot.layoutMap && (
                                    <a
                                      href={plot.layoutMap}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[10px] text-brand-violet hover:underline inline-flex items-center gap-0.5 font-medium"
                                    >
                                      <span>View Blueprint</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  )}
                                </div>
                              </td>

                              {/* Survey & Location */}
                              <td className="px-4 py-3">
                                <div className="font-mono text-slate-700 text-[11px]">
                                  {plot.surveyNumber || 'N/A'}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {plot.village || plot.taluk}, {plot.district}
                                </div>
                              </td>

                              {/* Price */}
                              <td className="px-4 py-3 font-semibold text-slate-800">
                                {plot.priceVisible && plot.price && plot.price > 0
                                  ? `₹${plot.price.toLocaleString('en-IN')}`
                                  : plot.priceDisplay || 'Contact'}
                              </td>

                              {/* Status Dropdown & Approval */}
                              <td className="px-4 py-3">
                                <select
                                  value={plot.availabilityStatus}
                                  onChange={(e) =>
                                    handleLandStatusUpdate(plot.id, e.target.value as LandAvailabilityStatus)
                                  }
                                  className={`px-2 py-1 rounded text-[11px] font-bold border ${
                                    plot.availabilityStatus === 'Available'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                      : plot.availabilityStatus === 'Sold'
                                      ? 'bg-red-50 text-red-800 border-red-300'
                                      : plot.availabilityStatus === 'Pending Verification'
                                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                                      : 'bg-slate-50 text-slate-800 border-slate-300'
                                  }`}
                                >
                                  {LAND_AVAILABILITY_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                                <span className={`text-[9px] font-bold uppercase tracking-wider block mt-1 ${
                                  plot.approvalStatus === 'Approved'
                                    ? 'text-emerald-700'
                                    : plot.approvalStatus === 'Rejected'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }`}>
                                  ● {plot.approvalStatus || 'Pending'}
                                </span>
                              </td>

                              {/* Actions */}
                              <td className="px-4 py-3 text-right space-x-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingLandPlot(plot);
                                    setIsLandFormModalOpen(true);
                                  }}
                                  className="p-1.5 text-slate-500 hover:text-brand-violet hover:bg-slate-100 rounded transition-colors"
                                  title="Edit Plot Details"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingLandPlot(plot)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                  title="Delete Plot"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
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
            )}

            {/* Sub-tab 2: Land Enquiries */}
            {landSubTab === 'enquiries' && (
              <div className="space-y-4">
                {isLoadingLandEnquiries ? (
                  <div className="py-20">
                    <LoadingState message="Fetching land plot enquiries..." />
                  </div>
                ) : landEnquiries.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-sm">No customer land enquiries registered yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {landEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{enq.fullName || enq.customerName}</span>
                            <span className="text-[11px] font-mono text-slate-400">Ref: {enq.referenceId || enq.id}</span>
                            <span className="bg-purple-100 text-brand-violet text-[10px] font-bold px-2 py-0.5 rounded">
                              {enq.interestedLayout} - Plot #{enq.interestedPlotNumber}
                            </span>
                          </div>
                          <span className="text-slate-400 text-[11px] font-mono">
                            {new Date(enq.createdDate || enq.createdAt || Date.now()).toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase">Mobile Number</span>
                            <a href={`tel:${enq.mobileNumber}`} className="font-bold text-slate-800 hover:underline">
                              +91 {enq.mobileNumber}
                            </a>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase">Email Address</span>
                            <a href={`mailto:${enq.email}`} className="font-bold text-slate-800 hover:underline">
                              {enq.email}
                            </a>
                          </div>
                        </div>

                        {enq.message && (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900 block mb-0.5">Buyer Message:</span>
                            &ldquo;{enq.message}&rdquo;
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: CUSTOMER ENQUIRIES MANAGEMENT (BUYER PII PROTECTED)    */}
        {/* ============================================================== */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">Customer Property Enquiries</h1>
                <p className="text-xs text-gray-500">
                  Buyer PII and lead submissions &middot; Accessible strictly to authorized admin personnel
                </p>
              </div>
            </div>

            {/* Enquiries Filter Bar */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-2xs flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search buyer name, email, phone, or property ID..."
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary"
                />
              </div>
              <div>
                <select
                  value={enquiryStatusFilter}
                  onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white"
                >
                  <option value="All">All Workflow Statuses</option>
                  <option value="Received">Received</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Enquiries List */}
            {isLoadingEnquiries ? (
              <div className="py-20"><LoadingState message="Fetching buyer enquiry records..." /></div>
            ) : enquiries.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-lg border border-gray-200">
                <p className="text-gray-500 text-sm">No customer enquiries found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white border border-gray-200 rounded-lg p-5 shadow-2xs hover:shadow-xs transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 text-sm">{enq.fullName}</span>
                          <span className="text-[11px] font-mono text-gray-400">({enq.id})</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              enq.status === 'Received'
                                ? 'bg-primary-100 text-primary-800'
                                : enq.status === 'Reviewed'
                                ? 'bg-blue-100 text-blue-800'
                                : enq.status === 'Contacted'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Inquiry for Property <strong>{enq.propertyId}</strong> ({enq.propertyTitle}) &middot;{' '}
                          <span className="text-gray-700 font-medium">{enq.propertyLocation}, Tamil Nadu</span>
                        </p>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-2">
                        <label htmlFor={`enq-status-${enq.id}`} className="text-xs text-gray-500 font-medium">
                          Workflow:
                        </label>
                        <select
                          id={`enq-status-${enq.id}`}
                          value={enq.status}
                          onChange={(e) =>
                            handleEnquiryStatusChange(
                              enq.id,
                              e.target.value as 'Received' | 'Reviewed' | 'Contacted' | 'Closed'
                            )
                          }
                          className="text-xs border border-gray-300 rounded px-2.5 py-1 bg-white font-medium text-gray-700 focus:ring-primary focus:border-primary"
                        >
                          <option value="Received">Received</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    {/* Buyer Contact Information (Protected PII) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 text-xs">
                      <div>
                        <span className="text-gray-600 block uppercase tracking-wider text-[10px]">Mobile Number</span>
                        <a href={`tel:${enq.mobileNumber}`} className="font-semibold text-gray-900 hover:text-primary">
                          {enq.mobileNumber}
                        </a>
                      </div>
                      <div>
                        <span className="text-gray-600 block uppercase tracking-wider text-[10px]">Email Address</span>
                        <a href={`mailto:${enq.email}`} className="font-semibold text-gray-900 hover:text-primary">
                          {enq.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-gray-600 block uppercase tracking-wider text-[10px]">Submitted At</span>
                        <span className="text-gray-700">{new Date(enq.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {/* Buyer Message */}
                    {enq.message && (
                      <div className="mt-3 p-3 bg-gray-50 rounded border border-gray-100 text-xs text-gray-700">
                        <span className="font-medium text-gray-900">Message from Buyer:</span> &ldquo;{enq.message}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: AUDIT TRAIL LOGS                                        */}
        {/* ============================================================== */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">System Audit Trail</h1>
                <p className="text-xs text-gray-500">
                  Immutable security and operational activity ledger across all administrative actions.
                </p>
              </div>
            </div>

            {/* Audit Filter */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-2xs flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Filter logs by actor, action, or description..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary"
                />
              </div>
              <div>
                <select
                  value={auditTypeFilter}
                  onChange={(e) => setAuditTypeFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-gray-300 rounded text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white"
                >
                  <option value="All">All Entity Types</option>
                  <option value="property">Property Listings</option>
                  <option value="enquiry">Customer Enquiries</option>
                  <option value="auth">Authentication &amp; Access</option>
                  <option value="system">System Events</option>
                </select>
              </div>
            </div>

            {/* Audit Log Entries */}
            {isLoadingAudit ? (
              <div className="py-20"><LoadingState message="Loading audit activity log..." /></div>
            ) : auditLogs.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-lg border border-gray-200">
                <p className="text-gray-500 text-sm">No audit activity recorded.</p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg shadow-2xs divide-y divide-gray-100">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded text-[11px]">
                          {log.action}
                        </span>
                        <span className="text-gray-500 font-mono text-[11px]">[{log.entityType}:{log.entityId.replace(/^(?:DEMO|TEST)-/, '')}]</span>
                      </div>
                      <span className="text-gray-400 text-[11px] font-mono">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-800 mt-1 font-medium">{log.details.replace(/(?:DEMO|TEST)-/g, '').replace(/\[(?:DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/g, '')}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Actor: <strong>{log.actorEmail}</strong> ({log.actorRole})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Property Form Modal (Add / Edit) */}
      <PropertyFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingProperty(null);
        }}
        onSaved={() => {
          showBanner(editingProperty ? 'Property updated successfully.' : 'Property listing created.');
          fetchProperties();
          fetchSummary();
        }}
        initialData={editingProperty}
      />

      {/* Archive Confirmation Modal (Soft Delete) */}
      <ArchiveConfirmModal
        isOpen={isArchiveModalOpen}
        onClose={() => {
          setIsArchiveModalOpen(false);
          setArchivingProperty(null);
        }}
        onConfirmed={() => {
          showBanner(`Property ${archivingProperty?.id} archived successfully.`);
          fetchProperties();
          fetchSummary();
        }}
        property={archivingProperty}
      />

      {/* Land Plot Form Modal (Add / Edit) */}
      <LandPlotFormModal
        isOpen={isLandFormModalOpen}
        plot={editingLandPlot}
        onClose={() => {
          setIsLandFormModalOpen(false);
          setEditingLandPlot(null);
        }}
        onSuccess={(savedPlot, isEdit) => {
          showBanner(
            isEdit
              ? `Plot #${savedPlot.plotNumber} updated successfully.`
              : `Plot #${savedPlot.plotNumber} created successfully.`
          );
          fetchLandPlots();
          fetchLandAnalytics();
        }}
      />

      {/* Land Batch Import Modal */}
      <LandImportModal
        isOpen={isLandImportModalOpen}
        onClose={() => setIsLandImportModalOpen(false)}
        onSuccess={(importedCount) => {
          showBanner(`Successfully verified and imported ${importedCount} plots.`);
          fetchLandPlots();
          fetchLandAnalytics();
        }}
      />

      {/* Delete Land Plot Confirmation Dialog */}
      {deletingLandPlot && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Confirm Deletion of Plot #{deletingLandPlot.plotNumber}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Are you sure you want to permanently delete Plot #{deletingLandPlot.plotNumber} in{' '}
                <strong>{deletingLandPlot.layoutName}</strong>? This action will remove the record from both public and admin databases.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeletingLandPlot(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmDeleteLandPlot}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete Plot
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EstateAdminDashboard;
