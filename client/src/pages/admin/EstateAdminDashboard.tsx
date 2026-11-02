import React, { useState, useEffect, useCallback } from 'react';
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

type ActiveTab = 'overview' | 'properties' | 'enquiries' | 'audit';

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

  // Initial load
  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  // Load active tab data
  useEffect(() => {
    if (activeTab === 'overview') fetchSummary();
    if (activeTab === 'properties') fetchProperties();
    if (activeTab === 'enquiries') fetchEnquiries();
    if (activeTab === 'audit') fetchAuditLogs();
  }, [activeTab, fetchSummary, fetchProperties, fetchEnquiries, fetchAuditLogs]);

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
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="font-heading font-bold text-lg tracking-tight">ZIMO Estate Admin</span>
              <span className="bg-primary-700 text-xs px-2.5 py-0.5 rounded-full font-mono text-primary-200">
                Authorized Console
              </span>
            </div>

            <div className="flex items-center gap-4">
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
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Listings</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{summary.properties.total}</p>
                    <p className="text-xs text-gray-400 mt-1">Managed assets</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-green-200 shadow-2xs bg-green-50/20">
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Published (Live)</p>
                    <p className="text-2xl font-bold text-green-900 mt-1">{summary.properties.published}</p>
                    <p className="text-xs text-green-600 mt-1">Visible to buyers</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-amber-200 shadow-2xs bg-amber-50/20">
                    <p className="text-xs font-medium text-amber-700 uppercase tracking-wider">Drafts</p>
                    <p className="text-2xl font-bold text-amber-900 mt-1">{summary.properties.drafts}</p>
                    <p className="text-xs text-amber-600 mt-1">Pending publication</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-2xs">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Archived</p>
                    <p className="text-2xl font-bold text-gray-700 mt-1">{summary.properties.archived}</p>
                    <p className="text-xs text-gray-400 mt-1">Soft deleted records</p>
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
                                <p className="font-bold text-gray-900 line-clamp-1">{prop.title}</p>
                                <p className="text-[11px] font-mono text-gray-500">{prop.id}</p>
                              </div>
                            </div>
                          </td>

                          {/* Location */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="font-semibold text-gray-800">{prop.location}</span>
                            <span className="block text-[10px] text-gray-400">Tamil Nadu</span>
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
                        <span className="text-gray-400 block uppercase tracking-wider text-[10px]">Mobile Number</span>
                        <a href={`tel:${enq.mobileNumber}`} className="font-semibold text-gray-900 hover:text-primary">
                          {enq.mobileNumber}
                        </a>
                      </div>
                      <div>
                        <span className="text-gray-400 block uppercase tracking-wider text-[10px]">Email Address</span>
                        <a href={`mailto:${enq.email}`} className="font-semibold text-gray-900 hover:text-primary">
                          {enq.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-gray-400 block uppercase tracking-wider text-[10px]">Submitted At</span>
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
                        <span className="text-gray-500 font-mono text-[11px]">[{log.entityType}:{log.entityId}]</span>
                      </div>
                      <span className="text-gray-400 text-[11px] font-mono">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-800 mt-1 font-medium">{log.details}</p>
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
    </div>
  );
};

export default EstateAdminDashboard;
