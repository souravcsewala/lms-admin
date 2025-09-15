import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { serverUrl } from "../../global/server";

const StudentEnrollCourseList = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [showPopup, setShowPopup] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [formData, setFormData] = useState({ duration: "", durationType: "day" });
  const [formError, setFormError] = useState(null);

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  const [showPaymentStatusPopup, setShowPaymentStatusPopup] = useState(false);
  const [selectedPaymentOrderId, setSelectedPaymentOrderId] = useState(null);
  const [newPaymentStatus, setNewPaymentStatus] = useState("");
  const [paymentStatusError, setPaymentStatusError] = useState(null);
  const [paymentStatusLoading, setPaymentStatusLoading] = useState(false);

  const ordersPerPage = 10;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${serverUrl}/admin/get-students-enroll-course-list/${userId}`);
        console.log("userenroll course data",response.data)
        if (response.data.message === "Fetched user paid/partial-paid orders successfully") {
          setOrders(response.data.orders);
        } else {
          setError("Failed to fetch orders");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  // ---------- helpers ----------
  const formatINR = (amt, currency = "INR") =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(Number(amt || 0));

  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const formatDateLong = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    const day = ordinal(d.getDate());
    const month = d.toLocaleString("en-IN", { month: "long" });
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const formatDateDMY = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  const calculateExpireDate = (startDate, duration, durationType) => {
    if (!startDate || !duration || !durationType) return "N/A";
    const start = new Date(startDate);
    let expireDate = new Date(start);

    if (durationType === "month") {
      expireDate.setMonth(start.getMonth() + parseInt(duration));
    } else if (durationType === "day") {
      expireDate.setDate(start.getDate() + parseInt(duration));
    }

    return expireDate.toLocaleDateString();
  };

  // ---------- actions ----------
  const handleCreateInvoice = (orderId) => {
    const order = orders.find((o) => o._id === orderId);
    if (order) {
      setInvoiceData(order);
      setShowInvoiceModal(true);
    } else {
      alert("Order not found.");
    }
  };

  // Print: keep modal mounted until AFTER print completes
  const handlePrintInvoice = () => {
    const cleanup = () => {
      setShowInvoiceModal(false);
      setInvoiceData(null);
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    setTimeout(() => window.print(), 100);
  };

  const handleExtendExpireDate = (orderId) => {
    setSelectedOrderId(orderId);
    setShowPopup(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormError(null);
      const response = await axios.post(`${serverUrl}/admin/extend-expiry-date`, {
        orderId: selectedOrderId,
        duration: formData.duration,
        durationType: formData.durationType,
      });

      if (response.status === 200) {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === selectedOrderId
              ? { ...order, expiryDate: response.data.newExpiryDate }
              : order
          )
        );
        setShowPopup(false);
        setFormData({ duration: "", durationType: "day" });
        alert("Expiry date extended successfully");
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Error extending expiry date");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const closePopup = () => {
    setShowPopup(false);
    setFormError(null);
    setFormData({ duration: "", durationType: "day" });
  };

  const closeInvoiceModal = () => {
    setShowInvoiceModal(false);
    setInvoiceData(null);
  };

  const openPaymentStatusPopup = (orderId) => {
    setSelectedPaymentOrderId(orderId);
    setShowPaymentStatusPopup(true);
    setNewPaymentStatus("");
    setPaymentStatusError(null);
  };

  const closePaymentStatusPopup = () => {
    setShowPaymentStatusPopup(false);
    setSelectedPaymentOrderId(null);
    setNewPaymentStatus("");
    setPaymentStatusError(null);
  };

  const handlePaymentStatusChange = (e) => {
    setNewPaymentStatus(e.target.value);
  };

  const handlePaymentStatusSubmit = async (e) => {
    e.preventDefault();
    if (!newPaymentStatus) {
      setPaymentStatusError("Please select a payment status.");
      return;
    }
    setPaymentStatusLoading(true);
    setPaymentStatusError(null);
    try {
      const response = await axios.patch(`${serverUrl}/admin/payment-status-change`, {
        orderId: selectedPaymentOrderId,
        paymentStatus: newPaymentStatus,
      });
      if (response.data.success) {
        // Update the orders state to reflect the new payment status
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === selectedPaymentOrderId
              ? { ...order, paymentStatus: newPaymentStatus }
              : order
          )
        );
        closePaymentStatusPopup();
      } else {
        setPaymentStatusError(response.data.message || "Failed to update payment status");
      }
    } catch (err) {
      console.log(err)
      setPaymentStatusError(err.response?.data?.message || "Error updating payment status");
    } finally {
      setPaymentStatusLoading(false);
    }
  };

  // ---------- pagination ----------
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(orders.length / ordersPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // ---------- totals for invoice (no IGST) ----------
  const subTotal = Number(invoiceData?.amount || 0);
  const grandTotal = subTotal; // IGST removed per your request
  const enrollOn = invoiceData?.paymentDate || invoiceData?.createdAt;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <style>
        {`
          @media print {
            body * { visibility: hidden !important; }
            .invoice-content, .invoice-content * { visibility: visible !important; }
            .invoice-content {
              position: absolute; left: 0; top: 0; width: 100%;
              height: auto; padding: 20mm; box-sizing: border-box;
            }
            /* Keep overlay container visible for printing */
            .modal-overlay {
              background: transparent !important;
              position: static !important;
            }
          }
        `}
      </style>

      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Enrolled Courses</h2>
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors duration-200"
        >
          Back
        </button>
      </div>

      {error && (
        <div className="text-center text-red-500 mb-4">{error}</div>
      )}

      {loading && (
        <div className="text-center my-4">
          <div className="text-gray-500">Loading...</div>
        </div>
      )}

      {!loading && orders.length === 0 && !error && (
        <div className="text-center text-gray-500">No enrolled courses found.</div>
      )}

      {!loading && orders.length > 0 && (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-blue-500">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Course Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Enroll Start Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Enroll Expire Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Payment Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Transaction ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.courseId?.title || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.courseId?.duration
                        ? `${order.courseId.duration} ${order.courseId.durationType}`
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.expiryDate
                        ? new Date(order.expiryDate).toLocaleDateString()
                        : calculateExpireDate(
                            order.createdAt,
                            order.courseId?.duration,
                            order.courseId?.durationType
                          )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.paymentStatus || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.transactionId || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleCreateInvoice(order._id)}
                        className="bg-green-500 text-white px-3 py-1 rounded-lg mr-2 hover:bg-green-600 transition-colors duration-200"
                      >
                        Create Invoice
                      </button>
                      <button
                        onClick={() => handleExtendExpireDate(order._id)}
                        className="bg-blue-500 text-white px-3 py-1 rounded-lg mr-2 hover:bg-blue-600 transition-colors duration-200"
                      >
                        Extend Expiry
                      </button>
                      <button
                        onClick={() => openPaymentStatusPopup(order._id)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 transition-colors duration-200"
                      >
                        Change Payment Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center px-6 py-4">
            <div className="text-sm text-gray-700">
              Showing {indexOfFirstOrder + 1} to {Math.min(indexOfLastOrder, orders.length)} of {orders.length} orders
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index + 1}
                  onClick={() => handlePageChange(index + 1)}
                  className={`px-3 py-1 rounded-lg ${
                    currentPage === index + 1
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Extend Expiry Popup ---------- */}
      {showPopup && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Extend Expiry Date</h3>
            {formError && (
              <div className="text-red-500 mb-4">{formError}</div>
            )}
            <form onSubmit={handleFormSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Duration</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleFormChange}
                  className="mt-1 p-2 w-full border rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter duration (e.g., 30)"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Duration Type</label>
                <select
                  name="durationType"
                  value={formData.durationType}
                  onChange={handleFormChange}
                  className="mt-1 p-2 w-full border rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="day">Day</option>
                  <option value="month">Month</option>
                  <option value="year">Year</option>
                  <option value="minute">Minute</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closePopup}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Extend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Invoice Modal (patterned) ---------- */}
      {showInvoiceModal && invoiceData && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 modal-overlay">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl invoice-content">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Invoice</h2>
              <div className="text-sm">Date: {formatDateLong(enrollOn)}</div>
            </div>

            {/* From / To / Meta */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-100 p-6 rounded-xl">
              {/* From (static) */}
              <div className="text-sm">
                <div className="font-semibold">From:</div>
                <div>Farz</div>
                <div className="mt-2 font-semibold">Address:</div>
                <div>INDIA</div>
                <div className="mt-2">Phone: 7596026790</div>
                <div>Email: info@farzacademy.com</div>
              </div>

              {/* To (dynamic) */}
              <div className="text-sm">
                <div className="font-semibold">To:</div>
                <div>{invoiceData.userId?.fullname || "-"}</div>
                <div className="mt-2">Phone: {invoiceData.userId?.phone || "-"}</div>
                <div>Email: {invoiceData.userId?.email || "-"}</div>
              </div>

              {/* Order Meta */}
              <div className="text-sm">
                <div><span className="font-semibold">Order ID:</span> {invoiceData.orderId}</div>
                <div><span className="font-semibold">Transaction Id:</span> {invoiceData.transactionId}</div>
                <div><span className="font-semibold">Payment Method:</span> {invoiceData.paymentGateway || "-"}</div>
                <div><span className="font-semibold">Currency:</span> {invoiceData.currency || "INR"}</div>
                <div><span className="font-semibold">Payment Status:</span> {invoiceData.paymentStatus || "-"}</div>
                <div><span className="font-semibold">Enroll on:</span> {formatDateLong(enrollOn)}</div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="font-semibold">EnrollEnd:</span>
                  <span>{formatDateDMY(invoiceData?.expiryDate)}</span>
                  {/* <button
                    onClick={() => handleExtendExpireDate(invoiceData._id)}
                    className="text-xs px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  >
                    Update
                  </button> */}
                </div>
              </div>
            </div>

            {/* Course Mode line for visual parity with your pattern */}
            <div className="mt-6 text-sm">
              <span className="font-semibold">Course Mode:</span>
            </div>

            {/* Course table */}
            <div className="mt-2 overflow-x-auto">
              <table className="min-w-full border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left px-4 py-2 border">Courses</th>
                    <th className="text-left px-4 py-2 border">Instructor</th>
                    <th className="text-left px-4 py-2 border">Currency</th>
                    <th className="text-left px-4 py-2 border">Net Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 border">
                      {invoiceData.courseId?.title || "N/A"}
                    </td>
                    <td className="px-4 py-2 border">info@farzacademy.com</td>
                    <td className="px-4 py-2 border">{invoiceData.currency || "INR"}</td>
                    <td className="px-4 py-2 border">{formatINR(subTotal, invoiceData.currency || "INR")}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Totals (no IGST) */}
            <div className="mt-6 space-y-2 text-right">
              <div className="flex justify-end gap-4">
                <div className="font-semibold">SUB TOTAL:</div>
                <div>{formatINR(subTotal, invoiceData?.currency || "INR")}</div>
              </div>
              <div className="flex justify-end gap-4 pt-2 border-t">
                <div className="font-bold">GRAND TOTAL :</div>
                <div className="font-bold">{formatINR(grandTotal, invoiceData?.currency || "INR")}</div>
              </div>
            </div>

            {/* Optional installment info */}
            {invoiceData.installmentPayment && (
              <div className="mt-4 text-sm">
                <div><span className="font-semibold">First Payment:</span> {formatINR(invoiceData.firstPayment || 0, invoiceData.currency || "INR")}</div>
                <div><span className="font-semibold">Remaining Payment:</span> {formatINR(invoiceData.remainingPayment || 0, invoiceData.currency || "INR")}</div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end mt-6 space-x-2">
              <button
                onClick={closeInvoiceModal}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handlePrintInvoice}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Change Payment Status Popup ---------- */}
      {showPaymentStatusPopup && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Change Payment Status</h3>
            {paymentStatusError && (
              <div className="text-red-500 mb-4">{paymentStatusError}</div>
            )}
            <form onSubmit={handlePaymentStatusSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Select New Payment Status</label>
                <select
                  value={newPaymentStatus}
                  onChange={handlePaymentStatusChange}
                  className="mt-1 p-2 w-full border rounded-lg focus:ring-yellow-500 focus:border-yellow-500"
                  required
                >
                  <option value="">Select status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="partial-paid">Partial Paid</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closePaymentStatusPopup}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                  disabled={paymentStatusLoading}
                >
                  {paymentStatusLoading ? "Updating..." : "Change Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentEnrollCourseList;
