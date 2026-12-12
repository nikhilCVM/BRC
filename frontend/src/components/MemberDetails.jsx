import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import API_URL from "../utils/api";
import { getAuthHeaders } from "../utils/authHeaders";

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "-";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

const showValue = (value) => value || "-";

const escapeHtml = (value) =>
  String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const detailRow = (label, value) => `
  <div class="field">
    <div class="label">${escapeHtml(label)}</div>
    <div class="value">${escapeHtml(value)}</div>
  </div>`;

const MemberDetails = () => {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/members/${id}`, {
          headers: getAuthHeaders()
        });
        setMember(response.data);
      } catch (err) {
        setError("Failed to fetch member details");
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=900,height=700");

    if (!printWindow) {
      window.print();
      return;
    }

    const familyRows = member.sonsDaughters?.length
      ? member.sonsDaughters
          .map(
            (familyMember) => `
              <tr>
                <td>${escapeHtml(showValue(familyMember.name))}</td>
                <td>${escapeHtml(showValue(familyMember.contact))}</td>
              </tr>`
          )
          .join("")
      : '<tr><td colspan="2" class="empty">No sons or daughters added.</td></tr>';

    printWindow.document.open();
    printWindow.document.write(`<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Member Details - ${escapeHtml(member.name)}</title>
          <style>
            @page { size: portrait; margin: 12mm; }
            * { box-sizing: border-box; }
            html, body { margin: 0; padding: 0; background: #fff; }
            body { color: #111827; font-family: Arial, Helvetica, sans-serif; font-size: 12px; }
            .sheet { width: 100%; }
            h1 { margin: 0 0 18px; font-size: 22px; }
            h2 { margin: 22px 0 10px; font-size: 16px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid #d1d5db; }
            .field { min-height: 48px; padding: 9px 10px; border-bottom: 1px solid #d1d5db; break-inside: avoid; }
            .field:nth-child(odd) { border-right: 1px solid #d1d5db; }
            .field.full { grid-column: 1 / -1; border-right: 0; }
            .label { margin-bottom: 4px; color: #6b7280; font-size: 11px; font-weight: bold; }
            .value { color: #111827; white-space: pre-wrap; }
            table { width: 100%; border-collapse: collapse; border: 1px solid #d1d5db; }
            th, td { padding: 9px 10px; border-bottom: 1px solid #d1d5db; text-align: left; }
            th { background: #f3f4f6; }
            tr { break-inside: avoid; }
            .empty { color: #6b7280; }
            @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="sheet">
            <h1>Member Details</h1>
            <div class="grid">
              ${detailRow("Name", member.name)}
              ${detailRow("Flat No", showValue(member.flatNo))}
              ${detailRow("Phone", showValue(member.phone))}
              ${detailRow("DOB", formatDate(member.dob))}
              ${detailRow("Blood Group", showValue(member.bloodGroup))}
              ${detailRow("Joined BRC Year", showValue(member.joinedBrcYear))}
              ${detailRow("Marriage Date", formatDate(member.marriageDate))}
              ${detailRow("Spouse Name", showValue(member.spouseName))}
              ${detailRow("Emergency Contact Person", showValue(member.emergencyContactPerson))}
              ${detailRow("Emergency Phone", showValue(member.emergencyPhone))}
              ${detailRow("Occupation Details", showValue(member.occupationDetails || member.occupation))}
              ${detailRow("Address", showValue(member.address)).replace('class="field"', 'class="field full"')}
              ${detailRow("Retired When/Where", showValue(member.retiredWhenWhere || member.retiredDetails)).replace('class="field"', 'class="field full"')}
              ${detailRow("Positions and Achievements", showValue(member.positionsAndAchievements)).replace('class="field"', 'class="field full"')}
              ${detailRow("Countries Visited", showValue(member.countriesVisited)).replace('class="field"', 'class="field full"')}
              ${detailRow("Additional Information", showValue(member.additionalInformation)).replace('class="field"', 'class="field full"')}
            </div>
            <h2>Sons / Daughters</h2>
            <table>
              <thead><tr><th>Name</th><th>Contact</th></tr></thead>
              <tbody>${familyRows}</tbody>
            </table>
          </div>
        </body>
      </html>`);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };
  };

  if (loading) {
    return <p className="p-6 text-gray-600">Loading member details...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  if (!member) {
    return <p className="p-6 text-gray-600">Member not found</p>;
  }

  return (
    <div className="member-details-print mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-gray-900">
          Member Details
        </h2>
        <button
          type="button"
          onClick={handlePrint}
          className="no-print inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Print
        </button>
      </div>

      <div className="grid gap-4 rounded-md border border-gray-200 bg-white p-5 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-gray-500">Name</p>
          <p className="text-gray-900">{member.name}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Flat No</p>
          <p className="text-gray-900">{showValue(member.flatNo)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Phone</p>
          <p className="text-gray-900">{showValue(member.phone)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">DOB</p>
          <p className="text-gray-900">{formatDate(member.dob)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Blood Group</p>
          <p className="text-gray-900">{showValue(member.bloodGroup)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Joined BRC Year</p>
          <p className="text-gray-900">{showValue(member.joinedBrcYear)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Marriage Date</p>
          <p className="text-gray-900">{formatDate(member.marriageDate)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Spouse Name</p>
          <p className="text-gray-900">{showValue(member.spouseName)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">
            Emergency Contact Person
          </p>
          <p className="text-gray-900">
            {showValue(member.emergencyContactPerson)}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">Emergency Phone</p>
          <p className="text-gray-900">{showValue(member.emergencyPhone)}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500">
            Occupation Details
          </p>
          <p className="text-gray-900">
            {showValue(member.occupationDetails || member.occupation)}
          </p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-500">Address</p>
          <p className="text-gray-900">{showValue(member.address)}</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-500">
            Retired When/Where
          </p>
          <p className="text-gray-900">
            {showValue(member.retiredWhenWhere || member.retiredDetails)}
          </p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-500">
            Positions and Achievements
          </p>
          <p className="text-gray-900">
            {showValue(member.positionsAndAchievements)}
          </p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-500">Countries Visited</p>
          <p className="text-gray-900">{showValue(member.countriesVisited)}</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-500">
            Additional Information
          </p>
          <p className="text-gray-900">
            {showValue(member.additionalInformation)}
          </p>
        </div>
      </div>

      <h3 className="mt-8 mb-4 text-xl font-semibold text-gray-900">
        Sons / Daughters
      </h3>

      {member.sonsDaughters && member.sonsDaughters.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 bg-white">
            <thead className="bg-gray-100">
              <tr>
                <th className="border-b px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Name
                </th>
                <th className="border-b px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Contact
                </th>
              </tr>
            </thead>

            <tbody>
              {member.sonsDaughters.map((familyMember, index) => (
                <tr key={`${familyMember.name}-${index}`} className="hover:bg-gray-50">
                  <td className="border-b px-4 py-3 text-sm text-gray-800">
                    {showValue(familyMember.name)}
                  </td>
                  <td className="border-b px-4 py-3 text-sm text-gray-800">
                    {showValue(familyMember.contact)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-600">No sons or daughters added.</p>
      )}
    </div>
  );
};

export default MemberDetails;
