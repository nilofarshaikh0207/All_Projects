import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import availableMemberService from "../../api/availableMemberService.js";
import meetingService from "../../api/meetingservice.js";
import apiService from "../../api/api.js";
import roleService from "../../api/roleService.js";
import assignedRoleService from "../../api/assignedRoleService.js"; // Import assignedRoleService
import backoutService from "../../api/backoutService.js";
import { getApplicableRoleCategories } from "../../constants/meetingCategories.js";
import { useAuth } from "../../context/AuthContext.jsx";

function AvailableMemberForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Extract meetingId from query params
  const searchParams = new URLSearchParams(location.search);
  const preselectedMeetingId = searchParams.get("meetingId");

  const [availableMember, setAvailableMember] = useState({
    meetingId: preselectedMeetingId || "",
    memberId: "",
    availabilityStatus: "AVAILABLE",
    preferredRoleIds: [],
  });

  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [assignedRoles, setAssignedRoles] = useState([]); // Add state for assigned roles
  const [autoPopulateWarning, setAutoPopulateWarning] = useState("");
  const [originalAvailabilityStatus, setOriginalAvailabilityStatus] = useState("");

  // Load meetings, members, roles
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [meetingsRes, membersRes, rolesRes] = await Promise.all([
          meetingService.getAllMeetings(),
          apiService.getMembers(),
          roleService.getAllRoles(),
        ]);

        const meetingsData = meetingsRes?.data?.data || [];
        // Keep only upcoming meetings, sorted DESC by start datetime
        const parseStart = (m) => {
          try {
            if (!m?.date || !m?.startTime) return null;
            if (String(m.date).includes("T")) return new Date(m.date);
            const start = String(m.startTime);
            const fixed = start.includes(":") && start.split(":").length === 2 ? `${start}:00` : start;
            const d = new Date(`${m.date}T${fixed}`);
            return isNaN(d.getTime()) ? null : d;
          } catch { return null; }
        };
        const now = new Date();
        const upcomingSorted = meetingsData
          .filter((m) => {
            const s = parseStart(m);
            return s && now < s;
          })
          .sort((a, b) => parseStart(b) - parseStart(a));
        setMeetings(upcomingSorted);

        const membersData = membersRes?.data?.data || [];
        setMembers(membersData);

        setRoles(Array.isArray(rolesRes) ? rolesRes : rolesRes?.data?.data || []);

        // Auto-select logged-in member
        if (!id && user && membersData.length > 0) {
          console.log("=== AUTO-POPULATION DEBUG ===");
          console.log("User from context:", JSON.stringify(user, null, 2));
          
          let userData = user;
          const storedUser = localStorage.getItem("tm_user");
          if (storedUser) {
            try {
              userData = { ...user, ...JSON.parse(storedUser) };
              console.log("Enhanced user data with localStorage:", JSON.stringify(userData, null, 2));
            } catch {}
          }

          console.log("Available members:", JSON.stringify(membersData.map(m => ({
            id: m.memberId,
            name: m.memberName,
            email: m.email
          })), null, 2));

          let matchedMember = null;
          if (userData.id || userData.userId) {
            const userId = userData.id || userData.userId;
            matchedMember = membersData.find((m) => m.memberId === userId);
            console.log(`ID match attempt (${userId}):`, JSON.stringify(matchedMember, null, 2));
          }
          if (!matchedMember && userData.email) {
            matchedMember = membersData.find(
              (m) => m.email?.toLowerCase() === userData.email.toLowerCase()
            );
            console.log(`Email match attempt (${userData.email}):`, JSON.stringify(matchedMember, null, 2));
          }
          if (!matchedMember && userData.name) {
            matchedMember = membersData.find(
              (m) => m.memberName?.toLowerCase() === userData.name.toLowerCase()
            );
            console.log(`Name match attempt (${userData.name}):`, JSON.stringify(matchedMember, null, 2));
          }
          if (matchedMember) {
            console.log("✅ Auto-populating with matched member:", JSON.stringify(matchedMember, null, 2));
            setAvailableMember((prev) => ({ ...prev, memberId: matchedMember.memberId }));
            setAutoPopulateWarning("");
          } else {
            console.log("❌ No matching member found for user:", JSON.stringify({
              id: userData.id,
              userId: userData.userId,
              email: userData.email,
              name: userData.name
            }, null, 2));
            setAutoPopulateWarning(
              "We couldn't identify your member record from your login. Please ensure you're signed in with a recognized account. Submission is disabled."
            );
          }
          console.log("=== END AUTO-POPULATION DEBUG ===");
        }

        // If editing, load availability
        if (id) {
          const amData = await availableMemberService.getAvailableMemberById(id);
          const rolesField = amData?.preferredRoles;
          let prefIds = [];
          if (Array.isArray(rolesField) && rolesField.length > 0) {
            // Could be array of objects or strings
            const orderedRoles = rolesField
              .slice()
              .sort((a, b) => {
                const getRank = (x) => {
                  if (!x || typeof x === 'string') return Number.MAX_SAFE_INTEGER;
                  return x.preferenceRank ?? x.preferenceOrder ?? x.order ?? x.sequence ?? Number.MAX_SAFE_INTEGER;
                };
                return getRank(a) - getRank(b);
              });
            prefIds = orderedRoles.map((r) => (typeof r === 'string' ? r : r?.roleId)).filter(Boolean);
          } else if (Array.isArray(amData?.preferredRoleIds)) {
            prefIds = amData.preferredRoleIds.filter(Boolean);
          }
          setAvailableMember({
            meetingId: amData?.meetingId ?? preselectedMeetingId ?? "",
            memberId: amData?.memberId ?? "",
            availabilityStatus: amData?.availabilityStatus ?? "AVAILABLE",
            preferredRoleIds: prefIds,
          });
          // Store original status for backout detection
          setOriginalAvailabilityStatus(amData?.availabilityStatus ?? "AVAILABLE");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [id, user]);

  // Add this effect to fetch assigned roles when meeting is selected
  useEffect(() => {
    const fetchAssignedRoles = async () => {
      if (!availableMember.meetingId) return;
      
      try {
        // Ensure meeting ID has M prefix for API call
        const normalizedMeetingId = String(availableMember.meetingId).startsWith('M') ? availableMember.meetingId : `M${availableMember.meetingId}`;
        console.log(`🔧 AvailableMemberForm - Original: ${availableMember.meetingId}, Normalized: ${normalizedMeetingId}`);
        
        const response = await assignedRoleService.getAssignedRolesByMeeting(normalizedMeetingId);
        setAssignedRoles(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching assigned roles:', error);
        setAssignedRoles([]);
      }
    };

    fetchAssignedRoles();
  }, [availableMember.meetingId]);

  // Filter roles whenever meeting changes
  useEffect(() => {
    const fetchMeetingRoles = async () => {
      if (availableMember.meetingId && roles.length > 0) {
        const selectedMeeting = meetings.find(
          (m) => String(m.meetingId) === String(availableMember.meetingId)
        );

        if (selectedMeeting) {
          try {
            // ✅ Always pass meetingId with M prefix
            const meetingResponse = await meetingService.getMeetingById(availableMember.meetingId);
            const meetingData = meetingResponse.data.data;

            // Get assigned role IDs for this meeting
            const assignedRoleIds = new Set(
              assignedRoles.map(ar => ar.roleId)
            );

            if (meetingData.roles && meetingData.roles.length > 0) {
              // Normalize to BASE role id (digits) for counting
              const normBase = (v) => {
                const s = String(v ?? '').trim();
                const head = s.includes('_') ? s.split('_')[0] : s; // handle composed like R12_2
                const digits = head.replace(/^R/i, '');
                return digits; // just digits for map key
              };

              // Planned instances per base role from meeting definition
              const plannedCounts = {};
              const meetingBaseToLabel = {};
              meetingData.roles.forEach((mr) => {
                const base = normBase(mr.baseRoleId || mr.roleId);
                if (!base) return;
                plannedCounts[base] = (plannedCounts[base] || 0) + 1;
                if (!meetingBaseToLabel[base]) {
                  meetingBaseToLabel[base] = mr.roleName || '';
                }
              });

              // Current assignments count per base role
              const assignedCounts = {};
              assignedRoles.forEach((ar) => {
                const base = normBase(ar.baseRoleId || ar.roleId);
                if (!base) return;
                assignedCounts[base] = (assignedCounts[base] || 0) + 1;
              });

              // Build unique role list from meeting roles and include ALL bases
              const uniqueRoles = [];
              const seenBase = new Set();
              meetingData.roles.forEach((mr) => {
                const base = normBase(mr.baseRoleId || mr.roleId);
                if (!base) return;
                if (seenBase.has(base)) return; // keep one card per base in preferred roles
                seenBase.add(base);
                const targetRoleId = `R${base}`;
                const fullRole =
                  roles.find((r) => String(r.roleId) === targetRoleId || String(r.roleId) === base) || {
                    roleId: targetRoleId,
                    roleName: meetingBaseToLabel[base] || mr.roleName,
                    roleDescription: mr.description || "",
                    category: mr.isCustom ? "CUSTOM" : "SHARED_ALL_MEETINGS",
                  };
                // Attach fullness flag and remaining count for UI
                const planned = plannedCounts[base] || 0;
                const taken = assignedCounts[base] || 0;
                uniqueRoles.push({
                  ...fullRole,
                  _isFull: taken >= planned && planned > 0,
                  _remaining: Math.max(0, planned - taken),
                });
              });

              setFilteredRoles(uniqueRoles);
            } else {
              const applicableCats = getApplicableRoleCategories(selectedMeeting.category);
              setFilteredRoles(
                roles.filter((r) => 
                  (r?.category || r?.roleCategory || "") && 
                  applicableCats.includes(r.category || r.roleCategory) &&
                  !assignedRoleIds.has(r.roleId) // Exclude assigned roles
                )
              );
            }
          } catch (err) {
            console.error("Error fetching meeting details:", err);
            const applicableCats = getApplicableRoleCategories(selectedMeeting.category);
            setFilteredRoles(
              roles.filter((r) =>
                (r?.category || r?.roleCategory || "") && 
                applicableCats.includes(r.category || r.roleCategory) &&
                !assignedRoleIds.has(r.roleId) // Exclude assigned roles
              )
            );
          }
        } else {
          setFilteredRoles([]);
        }
      } else {
        setFilteredRoles([]);
      }
    };

    if (roles.length > 0) fetchMeetingRoles();
  }, [availableMember.meetingId, meetings, roles, assignedRoles]); // Add assignedRoles to dependencies

  // Prevent duplicate availability: if adding and a record exists for this member+meeting, redirect to edit
  useEffect(() => {
    const enforceSingleSubmission = async () => {
      if (id) return; // only for add mode
      const mid = availableMember.meetingId;
      const memId = availableMember.memberId;
      if (!mid || !memId) return;
      try {
        const list = await availableMemberService.getAvailableMembersByMeetingRobust(mid);
        const mine = (Array.isArray(list) ? list : []).find(x => String(x.memberId) === String(memId));
        if (mine && mine.id) {
          await Swal.fire({
            icon: 'info',
            title: 'Availability already submitted',
            text: 'You have already submitted availability for this meeting. Redirecting you to edit it.',
            timer: 1800,
            showConfirmButton: false
          });
          navigate(`/available-members/edit/${mine.id}`);
        }
      } catch (e) {
        // ignore; fallback to normal add flow
      }
    };
    enforceSingleSubmission();
  }, [id, availableMember.meetingId, availableMember.memberId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAvailableMember((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "meetingId") updated.preferredRoleIds = [];
      return updated;
    });
  };

  const handleRoleChange = (e) => {
    const { value, checked } = e.target;
    setAvailableMember((prev) => {
      const current = Array.isArray(prev.preferredRoleIds) ? [...prev.preferredRoleIds] : Array.from(prev.preferredRoleIds || []);
      const idx = current.indexOf(value);
      if (checked) {
        if (idx === -1) current.push(value); // append to preserve selection order
      } else {
        if (idx !== -1) current.splice(idx, 1); // remove while preserving relative order
      }
      return { ...prev, preferredRoleIds: current };
    });
  };

  // Function to handle backout confirmation
  const handleBackoutConfirmation = async (selectedMeeting) => {
    const daysUntilMeeting = backoutService.calculateDaysUntilMeeting(selectedMeeting.date);
    const isWithinWeek = backoutService.isMeetingWithinWeek(selectedMeeting.date);
    
    let confirmationMessage;
    let confirmationTitle;
    
    if (isWithinWeek && daysUntilMeeting >= 0) {
      confirmationTitle = "⚠️ Last Minute Backout Warning";
      confirmationMessage = `Are you sure you want to back out? The meeting is only ${daysUntilMeeting} day${daysUntilMeeting !== 1 ? 's' : ''} away!
      
This will be recorded as a last-minute backout and may affect your participation record.`;
    } else {
      confirmationTitle = "Confirm Backout";
      confirmationMessage = "Are you sure you want to change your availability to unavailable?";
    }
    
    const result = await Swal.fire({
      title: confirmationTitle,
      text: confirmationMessage,
      icon: isWithinWeek ? "warning" : "question",
      showCancelButton: true,
      confirmButtonColor: isWithinWeek ? "#d33" : "#3085d6",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, proceed",
      cancelButtonText: "Cancel"
    });
    
    return result.isConfirmed;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("=== AVAILABILITY SUBMISSION DEBUG ===");
    console.log("Current availableMember state:", JSON.stringify(availableMember, null, 2));
    console.log("🔍 CRITICAL: availabilityStatus value:", availableMember.availabilityStatus);
    console.log("🔍 CRITICAL: availabilityStatus type:", typeof availableMember.availabilityStatus);
    
    // Validate required fields
    if (!availableMember.memberId) {
      console.log("❌ Validation failed: No memberId");
      Swal.fire("Member not identified", "We couldn't identify your member record. Please contact an admin.", "warning");
      return;
    }
    
    if (!availableMember.meetingId) {
      console.log("❌ Validation failed: No meetingId");
      Swal.fire("Meeting Required", "Please select a meeting.", "warning");
      return;
    }
    
    if (!availableMember.availabilityStatus) {
      console.log("❌ Validation failed: No availabilityStatus");
      Swal.fire("Status Required", "Please select your availability status.", "warning");
      return;
    }

    const disableRoles = ["UNAVAILABLE", "TENTATIVE"].includes(availableMember.availabilityStatus);
    const orderedIds = disableRoles
      ? []
      : (Array.isArray(availableMember.preferredRoleIds)
          ? availableMember.preferredRoleIds
          : Array.from(availableMember.preferredRoleIds || []));

    console.log("Disable roles:", disableRoles);
    console.log("Ordered role IDs:", orderedIds);

    // Build payload to match backend DTO structure
    const selectedMeeting = meetings.find(m => m.meetingId === availableMember.meetingId);
    const selectedMember = members.find(m => m.memberId === availableMember.memberId);
    
    console.log("Selected meeting:", selectedMeeting);
    console.log("Selected member:", selectedMember);
    
    if (!selectedMeeting) {
      console.log("❌ Meeting not found in meetings array");
      Swal.fire("Error", "Selected meeting not found. Please refresh and try again.", "error");
      return;
    }
    
    if (!selectedMember) {
      console.log("❌ Member not found in members array");
      Swal.fire("Error", "Selected member not found. Please refresh and try again.", "error");
      return;
    }

    // Check for backout scenario and show confirmation
    const isBackout = originalAvailabilityStatus === "AVAILABLE" && 
                     availableMember.availabilityStatus !== "AVAILABLE";
    
    console.log("🔍 Backout Detection Debug:");
    console.log("  - Original Status:", originalAvailabilityStatus);
    console.log("  - New Status:", availableMember.availabilityStatus);
    console.log("  - Is Backout:", isBackout);
    console.log("  - Has ID (existing record):", !!id);
    
    if (isBackout && id) { // Only for existing availability records
      console.log("🚨 Backout detected - showing confirmation");
      const confirmed = await handleBackoutConfirmation(selectedMeeting);
      if (!confirmed) {
        console.log("❌ Backout cancelled by user");
        return; // User cancelled the backout
      }
      console.log("✅ Backout confirmed by user - proceeding with update");
    }

    // Build payload to match backend AvailableMemberRequestDTO structure
    // Based on your backend model, it might expect nested objects
    const payload = {
      meetingId: availableMember.meetingId,
      memberId: parseInt(availableMember.memberId),
      availabilityStatus: availableMember.availabilityStatus,
      preferredRoleIds: orderedIds.length > 0 ? orderedIds : []
    };

    // Alternative payload structure if backend expects nested objects
    const alternativePayload = {
      meeting: {
        meetingId: availableMember.meetingId
      },
      member: {
        memberId: parseInt(availableMember.memberId)
      },
      availabilityStatus: availableMember.availabilityStatus,
      preferredRoles: orderedIds.length > 0 ? orderedIds.map(roleId => ({ roleId })) : []
    };

    console.log("=== PAYLOAD DEBUG ===");
    console.log("Final payload to be sent:", JSON.stringify(payload, null, 2));
    console.log("Payload keys:", Object.keys(payload));
    console.log("Payload values:");
    Object.entries(payload).forEach(([key, value]) => {
      console.log(`  ${key}:`, typeof value, value);
    });
    console.log("=== END PAYLOAD DEBUG ===");

    try {
      if (id) {
        console.log("Updating existing availability with ID:", id);
        const response = await availableMemberService.updateAvailableMember(id, payload);
        console.log("Update response:", response);
        Swal.fire("Success", "Availability updated successfully!", "success");
      } else {
        console.log("Adding new availability");
        
        // Guard against duplicate creation
        try {
          console.log("Checking for existing availability...");
          const list = await availableMemberService.getAvailableMembersByMeetingRobust(availableMember.meetingId);
          const mine = (Array.isArray(list) ? list : []).find(x => String(x.memberId) === String(availableMember.memberId));
          if (mine && mine.id) {
            console.log("Found existing availability:", mine);
            Swal.fire("Already Submitted", "You have already submitted availability for this meeting. Redirecting to edit.", "info");
            navigate(`/available-members/edit/${mine.id}`);
            return;
          }
          console.log("No existing availability found, proceeding with creation");
        } catch (duplicateCheckError) { 
          console.log("Duplicate check failed, proceeding anyway:", duplicateCheckError);
        }
        
        // First, let's test if the endpoint is reachable
        console.log("Testing backend connectivity...");
        try {
          const testResponse = await fetch('http://localhost:8080/available-members/getAllMembers');
          console.log("Backend connectivity test - status:", testResponse.status);
          if (testResponse.ok) {
            console.log("✅ Backend is reachable");
          } else {
            console.log("❌ Backend returned error:", testResponse.status);
          }
        } catch (connectivityError) {
          console.log("❌ Backend connectivity failed:", connectivityError);
        }

        // Verify that the Meeting and Member exist in our data
        console.log("=== DATA VERIFICATION ===");
        console.log("Selected meeting from form:", availableMember.meetingId);
        console.log("Selected member from form:", availableMember.memberId);
        console.log("Meeting exists in meetings array:", !!selectedMeeting);
        console.log("Member exists in members array:", !!selectedMember);
        console.log("Meeting details:", selectedMeeting);
        console.log("Member details:", selectedMember);
        
        // Check if the backend can find these entities
        console.log("Backend will look for:");
        console.log("- Meeting with ID:", availableMember.meetingId, "(using meetingRepository.findById)");
        console.log("- Member with ID:", parseInt(availableMember.memberId), "(using memberRepository.findById)");
        console.log("=== END DATA VERIFICATION ===");

        // Try different payload formats to find what works
        console.log("Attempting to add availability...");
        
        const payloadVariants = [
          { name: "Primary", payload },
          { name: "Alternative (nested objects)", payload: alternativePayload },
          { 
            name: "Minimal", 
            payload: {
              meetingId: String(availableMember.meetingId),
              memberId: parseInt(availableMember.memberId),
              availabilityStatus: String(availableMember.availabilityStatus)
            }
          },
          {
            name: "Simple with roles",
            payload: {
              meetingId: availableMember.meetingId,
              memberId: parseInt(availableMember.memberId),
              availabilityStatus: availableMember.availabilityStatus,
              preferredRoleIds: orderedIds
            }
          },
          {
            name: "Backend DTO style",
            payload: {
              meetingId: availableMember.meetingId,
              memberId: parseInt(availableMember.memberId),
              availabilityStatus: availableMember.availabilityStatus,
              preferredRoles: orderedIds.map(roleId => ({ roleId })),
              comments: ""
            }
          },
          {
            name: "Raw test",
            payload: {
              meetingId: "M4",
              memberId: 5,
              availabilityStatus: "AVAILABLE"
            }
          },
          {
            name: "Service-based payload",
            payload: {
              meetingId: availableMember.meetingId, // String ID that backend will use to find Meeting entity
              memberId: parseInt(availableMember.memberId), // Integer ID that backend will use to find Member entity  
              availabilityStatus: availableMember.availabilityStatus, // Enum value
              preferredRoleIds: orderedIds // Array of role IDs that backend will map to Role entities
            }
          },
          {
            name: "Debug payload with logs",
            payload: (() => {
              const debugPayload = {
                meetingId: availableMember.meetingId,
                memberId: parseInt(availableMember.memberId),
                availabilityStatus: availableMember.availabilityStatus,
                preferredRoleIds: orderedIds
              };
              console.log("Debug payload details:");
              console.log("- meetingId:", debugPayload.meetingId, "(type:", typeof debugPayload.meetingId, ")");
              console.log("- memberId:", debugPayload.memberId, "(type:", typeof debugPayload.memberId, ")");
              console.log("- availabilityStatus:", debugPayload.availabilityStatus, "(type:", typeof debugPayload.availabilityStatus, ")");
              console.log("- preferredRoleIds:", debugPayload.preferredRoleIds, "(type:", typeof debugPayload.preferredRoleIds, ", length:", debugPayload.preferredRoleIds?.length, ")");
              return debugPayload;
            })()
          }
        ];
        
        let response = null;
        let lastError = null;
        
        for (const variant of payloadVariants) {
          try {
            console.log(`Trying ${variant.name} payload:`, JSON.stringify(variant.payload, null, 2));
            console.log(`🔍 ${variant.name} availabilityStatus in payload:`, variant.payload.availabilityStatus);
            response = await availableMemberService.addAvailableMember(variant.payload);
            console.log(`✅ ${variant.name} payload succeeded:`, response);
            break;
          } catch (error) {
            console.log(`❌ ${variant.name} payload failed:`, error.response?.data || error.message);
            lastError = error;
          }
        }
        
        if (!response) {
          throw lastError;
        }
        Swal.fire("Success", "Availability added successfully!", "success");
      }
      // Navigate back to meetings if came from meeting page, otherwise to available members
      if (preselectedMeetingId) {
        navigate("/meetings");
      } else {
        navigate("/available-members");
      }
    } catch (err) {
      console.error("=== ERROR DETAILS ===");
      console.error("Error saving availability:", err);
      console.error("Error response:", err.response);
      console.error("Error response data:", err.response?.data);
      console.error("Error response status:", err.response?.status);
      console.error("Error response headers:", err.response?.headers);
      console.error("Request payload that failed:", payload);
      
      // Try to extract more detailed error information
      if (err.response?.data) {
        console.error("=== DETAILED ERROR DATA ===");
        console.error("Full error data object:", JSON.stringify(err.response.data, null, 2));
        console.error("Error message:", err.response.data.message);
        console.error("Error details:", err.response.data.details);
        console.error("Error timestamp:", err.response.data.timestamp);
        console.error("Error path:", err.response.data.path);
        console.error("=== END DETAILED ERROR DATA ===");
      }
      
      console.error("=== END ERROR DETAILS ===");
      
      // Provide more specific error messages
      let errorMessage = "Failed to save availability.";
      if (err.response) {
        if (err.response.status === 400) {
          const backendMessage = err.response.data?.message || err.response.data?.error || "";
          console.log("Backend validation error:", backendMessage);
          console.log("Full error response data:", err.response.data);
          
          // Handle specific validation errors
          if (backendMessage.includes("meeting") || backendMessage.includes("Meeting")) {
            errorMessage = "Invalid meeting selected. Please select a valid meeting and try again.";
          } else if (backendMessage.includes("member") || backendMessage.includes("Member")) {
            errorMessage = "Invalid member data. Please refresh the page and try again.";
          } else if (backendMessage.includes("role") || backendMessage.includes("Role")) {
            errorMessage = "Invalid role selection. Please check your role preferences and try again.";
          } else if (backendMessage.includes("availability") || backendMessage.includes("status")) {
            errorMessage = "Invalid availability status. Please select a valid status.";
          } else {
            errorMessage = backendMessage || "Invalid data provided. Please check all fields and try again.";
          }
        } else if (err.response.status === 404) {
          errorMessage = "Meeting or member not found. Please refresh and try again.";
        } else if (err.response.status === 500) {
          errorMessage = "Server error. Please try again later.";
          console.log("Server error details:", err.response.data);
        } else {
          errorMessage = `Server returned status ${err.response.status}. Please try again.`;
        }
      } else if (err.request) {
        errorMessage = "Network error. Please check your connection and try again.";
        console.log("Network error - no response received");
      } else {
        errorMessage = "An unexpected error occurred. Please try again.";
        console.log("Unexpected error:", err.message);
      }
      
      Swal.fire("Error", errorMessage, "error");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="fw-bold">{id ? "Edit Availability" : "Add Availability"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="meetingId" className="form-label">Meeting</label>
            <select
              className="form-control"
              id="meetingId"
              name="meetingId"
              value={String(availableMember.meetingId)}
              onChange={handleChange}
              required
              disabled={!!preselectedMeetingId}
            >
              <option value="">Select a Meeting</option>
              {meetings.map((m) => (
                <option key={m.meetingId} value={String(m.meetingId)}>
                  {m.date} - {m.theme}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label htmlFor="memberName" className="form-label">
              {(() => {
                const selectedMember = members.find((m) => m.memberId === availableMember.memberId);
                return selectedMember?.role === "GUEST" ? "Guest" : "Member";
              })()}
            </label>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                id="memberName"
                value={members.find((m) => m.memberId === availableMember.memberId)?.memberName || "Loading..."}
                readOnly
                style={{ backgroundColor: "#f8f9fa", cursor: "not-allowed" }}
              />
              {(() => {
                const selectedMember = members.find((m) => m.memberId === availableMember.memberId);
                if (selectedMember?.role === "GUEST") {
                  return (
                    <span className="input-group-text bg-info text-white">
                      <i className="fas fa-user-friends me-1"></i>
                      GUEST
                    </span>
                  );
                }
                return null;
              })()}
            </div>
            <input type="hidden" name="memberId" value={availableMember.memberId} />
            {autoPopulateWarning && (
              <div className="form-text text-danger mt-1">{autoPopulateWarning}</div>
            )}
          </div>

          <div className="col-md-6">
            <label htmlFor="availabilityStatus" className="form-label">Availability Status</label>
            <select
              className="form-control"
              id="availabilityStatus"
              name="availabilityStatus"
              value={availableMember.availabilityStatus}
              onChange={handleChange}
              required
            >
              <option value="AVAILABLE">Available</option>
              <option value="UNAVAILABLE">Unavailable</option>
              <option value="TENTATIVE">Tentative</option>
            </select>
          </div>

          <div className="col-md-12">
            <label className="form-label">
              Preferred Roles {['UNAVAILABLE', 'TENTATIVE'].includes(availableMember.availabilityStatus) ? '' : '(Select up to 3)'}
              {availableMember.meetingId && meetings.find(m => m.meetingId === availableMember.meetingId) && (
                <small className="text-muted ms-2">
                  - Showing roles assigned by VP Education for this meeting
                </small>
              )}
            </label>
            <div className="d-flex flex-wrap">
              {filteredRoles.length > 0 ? (
                filteredRoles.map((role) => {
                  const isStatusDisabled = ['UNAVAILABLE', 'TENTATIVE'].includes(availableMember.availabilityStatus);
                  const isCapDisabled = role._isFull === true;
                  const isMaxSelected = (Array.isArray(availableMember.preferredRoleIds) ? availableMember.preferredRoleIds.length : Array.from(availableMember.preferredRoleIds || []).length) >= 3 && !(Array.isArray(availableMember.preferredRoleIds) ? availableMember.preferredRoleIds.includes(role.roleId) : (availableMember.preferredRoleIds || new Set()).has(role.roleId));
                  const disabled = isStatusDisabled || isCapDisabled || isMaxSelected;
                  const helper = isCapDisabled
                    ? 'All assigned'
                    : Number.isFinite(role._remaining) && role._remaining >= 0
                    ? `${role._remaining} left`
                    : '';
                  return (
                    <div key={role.roleId} className="form-check me-3 mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        value={role.roleId}
                        id={`role-${role.roleId}`}
                        checked={Array.isArray(availableMember.preferredRoleIds) ? availableMember.preferredRoleIds.includes(role.roleId) : (availableMember.preferredRoleIds || new Set()).has(role.roleId)}
                        onChange={handleRoleChange}
                        disabled={disabled}
                      />
                      <label className="form-check-label" htmlFor={`role-${role.roleId}`}>
                        {role.roleName}
                        {helper && (
                          <span className={`ms-2 badge ${isCapDisabled ? 'bg-secondary' : 'bg-info text-dark'}`}>
                            {helper}
                          </span>
                        )}
                      </label>
                    </div>
                  );
                })
              ) : (
                <div className="text-muted">
                  {availableMember.meetingId
                    ? "No roles have been assigned to this meeting yet."
                    : "Please select a meeting first."}
                </div>
              )}
            </div>
          </div>

          <div className="col-12 mt-4">
            <button type="submit" className="btn btn-primary me-2" disabled={!availableMember.memberId}>
              {id ? "Update Availability" : "Add Availability"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                // Navigate back to meetings if came from meeting page, otherwise to available members
                if (preselectedMeetingId) {
                  navigate("/meetings");
                } else {
                  navigate("/available-members");
                }
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AvailableMemberForm;
