"use client";
import {
    updateLeadStatus,
    updateLeadAssignment,
    updateLeadDemo,
    updateLeadPriority,
    updateLeadFollowUp,
    updateLeadDetails,
    deleteLead,
  } from "@/lib/api";


  interface Props {
    leads:any[];
    setLeads: React.Dispatch<React.SetStateAction<any[]>>;
    setSelectedLead: React.Dispatch<React.SetStateAction<any>>;
    selectedLead:any;
    teamUsers?: string[];
    availableCourses?: string[];
    onEditLead?: (lead: any) => void;
  }

  const sourceColors: Record<string, string> = {
    "Website": "bg-gray-100 text-gray-700",
    "Google Sheet": "bg-green-100 text-green-700",
    "WhatsApp": "bg-blue-100 text-blue-700",
    "Facebook": "bg-indigo-100 text-indigo-700",
    "Instagram": "bg-pink-100 text-pink-700",
    "Manual": "bg-purple-100 text-purple-700",
  };

  const demoOptions = ["Will Join", "Not Joined", "Joined"];
  const priorityOptions = ["High", "Medium", "Low"];

const statusOptions = [
    "New Lead",
    "Contacted",
    "Interested",
    "Follow-up",
    "Admission Done",
    "Not Interested",
    "Free Classes Registered",
    "Demo Attended",
  ];

  const statusColors: Record<string, string> = {
    pending: "bg-gray-100 text-gray-700",
  
    "New Lead": "bg-blue-100 text-blue-700",
  
    Contacted: "bg-indigo-100 text-indigo-700",
  
    Interested: "bg-green-100 text-green-700",
  
    "Follow-up": "bg-yellow-100 text-yellow-700",
  
    "Admission Done": "bg-emerald-100 text-emerald-700",
  
    "Not Interested": "bg-red-100 text-red-700",
  
    "Free Classes Registered": "bg-purple-100 text-purple-700",
  
    "Demo Attended": "bg-orange-100 text-orange-700",
  };

const getTimeAgo = (date:string) => {

  const now = new Date();
  const created = new Date(date);

  const seconds = Math.floor(
    (now.getTime() - created.getTime()) / 1000
  );


  if(seconds < 60)
    return "Just now";


  const minutes = Math.floor(seconds / 60);

  if(minutes < 60)
    return `${minutes} min ago`;


  const hours = Math.floor(minutes / 60);

  if(hours < 24)
    return `${hours} hr ago`;


  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? "s" : ""} ago`;

};



export default function LeadTable({
    leads,
    setLeads,
    setSelectedLead,
    selectedLead,
    teamUsers = [],
    availableCourses = [],
    onEditLead
}:Props) {
  const dynamicAssignedUsers = Array.from(
    new Set([
      "Unassigned",
      ...teamUsers,
      ...leads.map((l) => l.assignedTo).filter(Boolean),
    ])
  );

  const allowedCourses = [
    "Data Analytics",
    "Data Science",
    "Digital Marketing",
    "Full Stack Developer",
  ];

  const allAvailableCourses = Array.from(
    new Set([
      ...allowedCourses,
      ...availableCourses.filter((c) => allowedCourses.includes(c)),
      ...leads
        .map((l) => l.courseName)
        .filter((c) => c && allowedCourses.includes(c)),
    ])
  );

  // Get current user from localStorage
  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('crmUser') || '{}') : {};
  const isAdmin = currentUser.role === 'admin' || !currentUser.role; // CRMAdmin has no role field

  const handleDelete = async (id:string) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lead?"
    );
  
    if (!confirmDelete) return;
  
    try {
  
      await deleteLead(id);
  
      setLeads((prev) =>
        prev.filter(
          (lead) => lead._id !== id
        )
      );
  
    } catch(error){
  
      console.error(
        "Delete failed",
        error
      );
  
      alert("Failed to delete lead");
  
    }
  
  };

return(

<div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">

<div className="overflow-x-auto">

<table className="w-full border-collapse min-w-[1200px]">

<thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">

<tr>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Name
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Contact
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Course
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Source
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Status
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Assigned To
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Demo
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Next Follow Up
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Priority
</th>


<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Notes
</th>

<th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
Action
</th>


</tr>

</thead>



<tbody>

{
leads.map((lead)=>(

<tr
key={lead._id}
onClick={() => setSelectedLead(lead)}
className={`
border-t border-gray-100
cursor-pointer
transition-all duration-300
hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:shadow-sm

${
selectedLead?._id===lead._id
?"bg-gradient-to-r from-violet-50 to-violet-100 shadow-sm ring-1 ring-violet-200 ring-inset"
:""
}
`}
>


{/* NAME */}

<td className="p-5">

<div className="font-semibold text-gray-900 text-sm">
{lead.fullName}
</div>

<div className="text-xs text-gray-400 mt-1">
{getTimeAgo(lead.createdAt)}
</div>

</td>



{/* CONTACT */}

<td className="p-5">

<div className="text-gray-700 text-sm font-medium">
{lead.phoneNumber || lead.phone || "-"}
</div>

<div className="text-xs text-gray-400 mt-1">
{lead.email}
</div>

</td>



{/* COURSE */}

<td className="p-5">
  <select
    onClick={(e) => e.stopPropagation()}
    value={lead.courseName || ""}
    onChange={async (e) => {
      const newCourse = e.target.value;
      try {
        await updateLeadDetails(lead._id, { courseName: newCourse });
        setLeads((prev) =>
          prev.map((item) =>
            item._id === lead._id ? { ...item, courseName: newCourse } : item
          )
        );
      } catch (error) {
        console.log("Error updating course", error);
      }
    }}
    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-800 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500 shadow-sm hover:border-violet-400 transition-all max-w-[160px] truncate"
  >
    <option value="">Select Course</option>
    {allAvailableCourses.map((course) => (
      <option key={course} value={course}>
        {course}
      </option>
    ))}
  </select>
</td>



{/* SOURCE */}

<td className="p-5">
  <span
    className={`px-4 py-2 rounded-full text-xs font-bold border ${
      sourceColors[lead.leadSource] ||
      "bg-gray-100 text-gray-700 border-gray-200"
    }`}
  >
    {lead.leadSource || "Website"}
  </span>
</td>



{/* STATUS */}

<td className="p-5">

<select
onClick={(e) => e.stopPropagation()}
value={lead.status || "New Lead"}
onChange={async (e)=>{

  const newStatus = e.target.value;

  try {

    await updateLeadStatus(
        lead._id,
        newStatus
      );
      
      setLeads(prev =>
        prev.map(item =>
          item._id === lead._id
            ? {...item, status:newStatus}
            : item
        )
      );

  } catch(error){

    console.log(error);

  }

}}

className={`px-4 py-2 rounded-full border-0 text-xs font-bold cursor-pointer outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-1 shadow-sm
${statusColors[lead.status] || "bg-gray-100 text-gray-700"}`}
>

{
statusOptions.map((status)=>(
<option 
key={status}
value={status}
>
{status}
</option>
))
}

</select>

</td>



{/* ASSIGNED */}

<td className="p-5">
  <div className="flex items-center gap-3">

    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-100 to-violet-200 text-violet-700 flex items-center justify-center font-semibold text-xs shadow-sm">
      {(lead.assignedTo || "U")
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)}
    </div>

    <select
      value={lead.assignedTo || "Unassigned"}
      onClick={(e) => e.stopPropagation()}
      onChange={async (e) => {
        const assignedTo = e.target.value;

        try {
          await updateLeadAssignment(
            lead._id,
            assignedTo
          );

          setLeads((prev) =>
            prev.map((item) =>
              item._id === lead._id
                ? { ...item, assignedTo }
                : item
            )
          );
        } catch (error) {
          console.log(error);
        }
      }}
      className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-900 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500 shadow-sm hover:border-violet-400 transition-all min-w-[130px]"
    >
      {dynamicAssignedUsers.map((user) => (
        <option key={user} value={user} className="text-gray-900 bg-white font-medium">
          {user}
        </option>
      ))}
    </select>

  </div>
</td>


{/* DEMO */}

<td className="p-5">
  <select
    onClick={(e) => e.stopPropagation()}
    value={lead.demo || ""}
    onChange={async (e) => {
      const demo = e.target.value;
      try {
        await updateLeadDemo(lead._id, demo);
        setLeads((prev) =>
          prev.map((item) =>
            item._id === lead._id
              ? { ...item, demo }
              : item
          )
        );
      } catch (error) {
        console.log(error);
      }
    }}
    className={`px-4 py-2 rounded-full text-xs font-bold border-0 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500 shadow-sm ${
      lead.demo === "Will Join" ? "bg-green-100 text-green-700 border-green-200" :
      lead.demo === "Joined" ? "bg-blue-100 text-blue-700 border-blue-200" :
      lead.demo === "Not Joined" ? "bg-red-100 text-red-700 border-red-200" :
      "bg-gray-100 text-gray-700 border-gray-200"
    }`}
  >
    <option value="">-</option>
    {demoOptions.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
</td>


{/* NEXT FOLLOW UP */}

<td className="p-5">
  <input
    type="date"
    value={lead.nextFollowUp || ""}
    onClick={(e) => e.stopPropagation()}
    onChange={async (e) => {
      const nextFollowUp = e.target.value;
      try {
        await updateLeadFollowUp(lead._id, nextFollowUp);
        setLeads((prev) =>
          prev.map((item) =>
            item._id === lead._id
              ? { ...item, nextFollowUp }
              : item
          )
        );
      } catch (error) {
        console.log(error);
      }
    }}
    className="px-4 py-2 rounded-xl text-xs border border-gray-300 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-gray-900 bg-white font-medium"
  />
</td>


{/* LEAD PRIORITY */}

<td className="p-5">
  <select
    onClick={(e) => e.stopPropagation()}
    value={lead.leadPriority || ""}
    onChange={async (e) => {
      const leadPriority = e.target.value;
      try {
        await updateLeadPriority(lead._id, leadPriority);
        setLeads((prev) =>
          prev.map((item) =>
            item._id === lead._id
              ? { ...item, leadPriority }
              : item
          )
        );
      } catch (error) {
        console.log(error);
      }
    }}
    className={`px-4 py-2 rounded-full text-xs font-bold border-0 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500 shadow-sm ${
      lead.leadPriority === "High" ? "bg-red-100 text-red-700 border-red-200" :
      lead.leadPriority === "Medium" ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
      lead.leadPriority === "Low" ? "bg-green-100 text-green-700 border-green-200" :
      "bg-gray-100 text-gray-700 border-gray-200"
    }`}
  >
    <option value="">-</option>
    {priorityOptions.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
</td>


{/* LEAD NOTES */}

<td className="p-5 text-sm text-gray-700 max-w-[150px] truncate">
  {lead.leadNotes || "-"}
</td>

{/* delete */}

<td className="p-5">
  <div className="flex items-center gap-2">
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (onEditLead) {
          onEditLead(lead);
        } else {
          setSelectedLead(lead);
        }
      }}
      className="px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100 transition-all border border-violet-200 shadow-sm"
    >
      Edit
    </button>
    {isAdmin && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleDelete(lead._id);
        }}
        className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-all border border-red-200 shadow-sm"
      >
        Delete
      </button>
    )}
  </div>
</td>


</tr>

))
}


</tbody>


</table>

</div>

</div>

)

}