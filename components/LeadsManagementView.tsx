"use client";
import StatsCards from "@/components/StatsCards";
import LeadTabs from "@/components/LeadTabs";
import LeadToolbar from "@/components/LeadToolbar";
import LeadDetailsDrawer from "@/components/LeadDetailsDrawer";
import AddLeadModal from "@/components/AddLeadModal";
import EditLeadModal from "@/components/EditLeadModal";
import { useEffect, useState } from "react";
import { getLeads, getAllCRMUsers, getCourses } from "@/lib/api";
import LeadTable from "@/components/LeadTable";

interface Props {
  mode?: "leads" | "admission";
}

/** Check whether a lead originated from an Admission form submission. */
const isAdmissionLead = (lead: any) =>
  lead?.formType?.toLowerCase() === "admission" ||
  lead?.leadType?.toLowerCase() === "admission";

export default function LeadsManagementView({ mode = "leads" }: Props) {
  const isAdmissionMode = mode === "admission";

  const [leads, setLeads] = useState<any[]>([]);
  const [teamUsers, setTeamUsers] = useState<string[]>([]);
  const [availableCourses, setAvailableCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("all");
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [status, setStatus] = useState("all");
  const [assignedTo, setAssignedTo] = useState("all");
  const [course, setCourse] = useState("all");
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [showAddLead, setShowAddLead] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const LEADS_PER_PAGE = 10;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsData, usersData, coursesData] = await Promise.all([
          getLeads(),
          getAllCRMUsers().catch(() => ({ data: [] })),
          getCourses().catch(() => ({ data: [] })),
        ]);

        setLeads(leadsData.data || []);
        if (usersData?.data && Array.isArray(usersData.data)) {
          const names = usersData.data.map((u: any) => u.name).filter(Boolean);
          setTeamUsers(names);
        }
        if (coursesData?.data && Array.isArray(coursesData.data)) {
          setAvailableCourses(coursesData.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedTab, source, status, assignedTo, course]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
          <p className="text-gray-500">
            {isAdmissionMode ? "Loading admission leads..." : "Loading leads..."}
          </p>
        </div>
      </div>
    );
  }

  const baseLeads = isAdmissionMode ? leads.filter(isAdmissionLead) : leads;

  const filteredLeads = baseLeads.filter((lead) => {
    const matchesSearch =
      lead.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      lead.email?.toLowerCase().includes(search.toLowerCase()) ||
      (lead.phoneNumber || lead.phone || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesTab =
      selectedTab === "all"
        ? true
        : selectedTab === "New Lead"
        ? lead.status === "New Lead" || lead.status === "pending"
        : lead.status === selectedTab;

    const matchesSource =
      isAdmissionMode || source === "all" ? true : lead.leadType === source;

    const matchesStatus = status === "all" ? true : lead.status === status;

    const matchesAssigned =
      assignedTo === "all" ? true : lead.assignedTo === assignedTo;

    const matchesCourse = course === "all" ? true : lead.courseName === course;

    return (
      matchesSearch &&
      matchesTab &&
      matchesSource &&
      matchesStatus &&
      matchesAssigned &&
      matchesCourse
    );
  });

  const totalPages = Math.ceil(filteredLeads.length / LEADS_PER_PAGE);
  const startIndex = (currentPage - 1) * LEADS_PER_PAGE;
  const endIndex = startIndex + LEADS_PER_PAGE;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

  return (
    <div className="w-full p-8 space-y-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Heading */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
          {isAdmissionMode ? "Admission" : "Leads Management"}
        </h1>
        <p className="text-gray-500 mt-2 text-lg">
          {isAdmissionMode
            ? "Manage, assign and track students who filled out the admission form."
            : "Manage, assign and track all your leads efficiently."}
        </p>
      </div>

      <LeadToolbar
        search={search}
        setSearch={setSearch}
        source={source}
        setSource={setSource}
        status={status}
        setStatus={setStatus}
        assignedTo={assignedTo}
        setAssignedTo={setAssignedTo}
        course={course}
        setCourse={setCourse}
        teamUsers={teamUsers}
        onAddLead={() => setShowAddLead(true)}
        hideSourceFilter={isAdmissionMode}
        addButtonLabel={isAdmissionMode ? "Add Admission" : "Add Lead"}
      />

      <StatsCards leads={baseLeads} />

      <LeadTabs
        leads={baseLeads}
        selected={selectedTab}
        setSelected={setSelectedTab}
      />

      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0">
          {filteredLeads.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-16 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <svg
                  className="w-10 h-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {isAdmissionMode ? "No admission leads found" : "No leads found"}
              </h3>
              <p className="text-gray-500 text-lg">
                {isAdmissionMode
                  ? "Students who submit the admission form will appear here automatically."
                  : "Try adjusting your filters or add a new lead to get started."}
              </p>
            </div>
          ) : (
            <LeadTable
              leads={paginatedLeads}
              setLeads={setLeads}
              setSelectedLead={setSelectedLead}
              selectedLead={selectedLead}
              teamUsers={teamUsers}
              availableCourses={availableCourses}
              onEditLead={(lead) => setEditingLead(lead)}
            />
          )}
        </div>

        {showAddLead && (
          <AddLeadModal
            setLeads={setLeads}
            onClose={() => setShowAddLead(false)}
            teamUsers={teamUsers}
            availableCourses={availableCourses}
            defaultFormType={isAdmissionMode ? "admission" : "lead"}
            defaultLeadType={isAdmissionMode ? "Admission" : "Manual"}
          />
        )}

        {editingLead && (
          <EditLeadModal
            lead={editingLead}
            setLeads={setLeads}
            onClose={() => setEditingLead(null)}
            availableCourses={availableCourses}
            teamUsers={teamUsers}
          />
        )}

        <div className="w-[360px] shrink-0 sticky top-6 hidden lg:block">
          <LeadDetailsDrawer lead={selectedLead} setLeads={setLeads} />
        </div>
      </div>

      {filteredLeads.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-gray-900 font-semibold">
              Showing{" "}
              <span className="font-bold text-violet-700">
                {startIndex + 1}–{Math.min(endIndex, filteredLeads.length)}
              </span>{" "}
              of <span className="font-bold text-gray-900">{filteredLeads.length}</span>{" "}
              {isAdmissionMode ? "admissions" : "leads"}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold text-sm text-gray-800 bg-white shadow-sm"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => {
                const page = i + 1;

                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 2 && page <= currentPage + 2)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-xl border transition-all font-semibold text-sm ${
                        currentPage === page
                          ? "bg-gradient-to-r from-violet-600 to-violet-700 text-white border-violet-600 shadow-md"
                          : "hover:bg-gray-50 border-gray-300 text-gray-800 bg-white"
                      }`}
                    >
                      {page}
                    </button>
                  );
                }

                if (page === currentPage - 3 || page === currentPage + 3) {
                  return (
                    <span key={page} className="px-2 text-gray-500 font-bold">
                      ...
                    </span>
                  );
                }

                return null;
              })}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold text-sm text-gray-800 bg-white shadow-sm"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
