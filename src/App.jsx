import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";
import { useState } from "react";


function App() {

    const [invoice, setInvoice] = useState({
        invoiceNumber: "INV-001",
        date: new Date().toISOString().split("T")[0],

        clientName: "",
        clientAddress: "",

        tax: 18,

        items: [
            {
                id: Date.now(),
                description: "",
                quantity: "",
                rate: 0
            },
        ],
    });

    // Update invoice fields

    const handleChange = (e) => {
        const { name, value } = e.target;

        setInvoice((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // update client details
    const handleClientChange = (e) => {
        const { name, value } = e.target;

        setInvoice((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Add new item

    const addItem = () => {
        setInvoice((prev) => ({
            ...prev,
            items: [
                ...prev.items,
                {
                    id: Date.now(),
                    description: "",
                    quantity: 1,
                    rate: 0,
                },
            ],
        }));
    };

    // Update item

    const updateItem = (id, field, value) => {
        setInvoice((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        [field]:
                            field === "description"
                                ? value
                                : Number(value),

                    }
                    : item
            ),
        }));
    };

    //Delete item
    const deleteItem = (id) => {
        setInvoice((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== id),
        }));
    };

    // Calculate subtotal
    const subtotal = invoice.items.reduce((total, item) => {
        return total + item.quantity * item.rate;
    }, 0);

    // Calculate tax
    const taxAmount = (subtotal * Number(invoice.tax || 0)) / 100;

    // Calculate grand total
    const grandTotal = subtotal + taxAmount;

    // Generate PDF
    const generatePDF = async () => {
  try {
    const element = document.getElementById("invoice-preview");

    if (!element) {
      console.error("Invoice preview not found");
      return;
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imageData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(
      imageData,
      "PNG",
      0,
      0,
      pdfWidth,
      pdfHeight
    );

    pdf.save(`${invoice.invoiceNumber || "invoice"}.pdf`);

  } catch (error) {
    console.error("PDF generation failed:", error);
  }
};

    // Print invoice
    const printInvoice = () => {
        window.print();
    };

    return (

        <div className="min-h-screen bg-slate-100 py-8 px-4">

            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                    Invoice Builder
                </h1>

                <p className="text-slate-500 mt-2">Create professional invoice quickly and easily.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">

                <h2 className="text-xl font-bold text-slate-800 mb-6">Invoice Details</h2>

                {/*Invoice Information*/}
                <div className="grid md:grid-cols-2 gap-4">

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">
                            Invoice Number
                        </label>

                        <input
                            type="text"
                            name="invoiceNumber"
                            value={invoice.invoiceNumber}
                            onChange={handleChange}
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">
                            Invoice Date
                        </label>

                        <input
                            type="date"
                            name="date"
                            value={invoice.date}
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {/* Client information */}

                <div className="mt-6">
                    <h3 className="font-semibold text-slate-700 mb-4">
                        Client Information
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">
                                Client Name
                            </label>

                            <input
                                type="text"
                                name="clientName"
                                value={invoice.clientName}
                                placeholder="Enter the client name"
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                onChange={handleClientChange}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">
                                Client Address
                            </label>

                            <textarea
                                name="clientAddress"
                                value={invoice.clientAddress}
                                onChange={handleClientChange}
                                placeholder="Enter client address"
                                rows="3"
                                className="w-full border border-slate-300 rouded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/*Item */}
                <div className="mt-8">
                    <div className="flex justify-between items-center mb-4">

                        <h3 className="font-semibold text-lg text-slate-700">
                            Line Items
                        </h3>

                        <button
                            onClick={addItem}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                        >
                            +Add Item
                        </button>

                    </div>

                    <div className="space-y-4">

                        {invoice.items.map((item, index) => (
                            <div
                                key={item.id}
                                className="border border-slate-200 rounded-xl p-4 bg-slate-50"
                            >
                                <div className="flex justify-between mb-3">
                                    <span className="font-medium text-slate-600">
                                        Item{index + 1}

                                    </span>

                                    {invoice.items.length > 1 && (
                                        <button
                                            onClick={() => deleteItem(item.id)}
                                            className="text-red-500 hover:text-red-700 text-sm font-medium">
                                            Delete
                                        </button>

                                    )}

                                </div>

                                <div className="grid md:grid-cols-2 gap-3">

                                    <div className="md:col-span-2">
                                        <label className="text-sm text-slate-500">
                                            Description
                                        </label>

                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) =>
                                                updateItem(
                                                    item.id,
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Product or service"
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                                        />

                                        <div>
                                            <label className="text-sm text-slate-500">
                                                Quantity
                                            </label>

                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "quantity",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1" />
                                        </div>

                                        <div>
                                            <label className="text-sm text-slate-500">
                                                Unit Rate ₹
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                value={item.rate}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "rate",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                                            />
                                        </div>
                                    </div>

                                    <div className="text-right mt-3 font-semibold text-slate-700">
                                        Amount: ₹
                                        {(item.quantity * item.rate).toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>

                </div>

                {/*Tax */}
                <div className="mt-6">
                    <label>
                        Tax (%)
                    </label>

                    <input
                        type="number"
                        name="tax"
                        value={invoice.tax}
                        onChange={handleChange}
                        min="0"
                        className="w-full border border-slate-300 rounded-lg px-4 py-3"
                    />

                </div>

                {/* ======================== PREVIEW ==================== */}

                <div>
                    <div
                        id="invoice-preview"
                        className="bg-white shadow-xl rounded-xl p-8 min-h-[800]"
                    >

                        {/* Invoice header */}
                        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b pb-6">

                            <div>
                                <h2 className="text-3xl font-bold text-blue-600">
                                    INVOICE
                                </h2>

                                <p className="text-slate-500 mt-2">
                                    Professional Invoice
                                </p>
                            </div>

                            <div className="text-left sm:text-right">

                                <p>
                                    #{invoice.invoiceNumber}
                                </p>

                                <p className="text-slate-500">
                                    Date: {invoice.date}
                                </p>

                            </div>

                        </div>

                        {/*Client */}
                        <div className="grid sm:grid-cols-2 gap-8 mt-8">

                            <div>
                                <p className="text-sm text-slate-400 uppercase font-semibold">
                                    Bill To
                                </p>

                                <h3 className="font-bold text-lg mt-2">
                                    {invoice.clientName || "Client Name"}
                                </h3>

                                <p className="text-slate-500 whitespace-pre-line mt-1">
                                    {invoice.clientAddress || "Client Address"}
                                </p>
                            </div>

                            <div className="sm:text-right">
                                <p className="text-sm text-slate-400 uppercase font-semibold">
                                    Payment
                                </p>

                                <p className="mt-2 text-slate-600">
                                    Please pay the total amount shown below
                                </p>
                            </div>

                        </div>

                        {/*Item table */}
                        <div className="mt-10 overflow-x-auto">
                            <table className="w-full text-sm">

                                <thead>
                                    <tr className="border-b-2 border-slate-200">
                                        <th className="text-left py-3">
                                            Decription
                                        </th>

                                        <th className="text-center py-3">
                                            Qty
                                        </th>

                                        <th className="text-right py-3">
                                            Rate
                                        </th>

                                        <th className="text-right py-3">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {invoice.items.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-100">
                                            <td className="py-4">
                                                {item.description || "Item"}
                                            </td>

                                            <td className="text-center py-4">
                                                {item.quantity}
                                            </td>

                                            <td className="text-right py-4">
                                                ₹{Number(item.rate).toFixed(2)}
                                            </td>

                                            <td className="text-right py-4 font-medium">
                                                ₹
                                                {(
                                                    item.quantity * item.rate
                                                ).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Total */}
                            <div className="flex justify-end mt-8 border border-2 border-gray-100 p-4 bg-gray-50 rounded py-5 px-4 text-left">
                                <div className="w-full sm:w-80 space-y-3">
                                    <div className="flex justify-between">
                                        <span>
                                            Subtotal
                                        </span>

                                        <span>
                                            ₹{subtotal.toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span>
                                            Tax({invoice.tax}%)
                                        </span>
                                        <span>
                                            ₹{taxAmount.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="border-t pt-4 flex justify-between text-xl font-bold">
                                        <span>Total Price:</span>
                                        <span className="text-blue-600">
                                            ₹{grandTotal.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                    



                            {/*Footer*/}


                            <div className="flex items-center justify-center bg-gray-900 text-white p-6 rounded-xl mt-20">
                                <h1 className="text-4xl font-extrabold tracking-wide">
                                    Biz<span className="text-blue-500">Grow</span>
                                </h1>
                            </div>


                            <div>
                                Thank u for your business
                            </div>
                            <span>
                                Please visit again 😊
                            </span>
                        </div>
                    </div>
                </div>

                         {/*Button */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-8">

                        <button
                            onClick={generatePDF}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition">
                            Download PDF
                        </button>

                        <button
                            onClick={printInvoice}
                            className="flex-1 bg-slate-800 hover:bg-slate-900 text-white py-3 rounded-xl font-semibold transition">
                            Print Invoice
                        </button>

                    </div>
            </div>
        </div>
    )

}

export default App