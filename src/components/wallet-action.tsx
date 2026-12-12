{type === "deposit" ? (
  <div className="my-4 flex flex-col items-center gap-3 rounded-xl border bg-white p-4 text-center">
    <p className="text-sm font-semibold text-gray-900">
      Scan QR PH to Cash In
    </p>
    <img
      src="/qrph-cashin.png"
      alt="QR PH Cash In Code"
      className="h-60 w-60 rounded-lg object-contain"
    />
    <p className="text-xs text-gray-600">
      I-scan ang QR PH code gamit ang GCash, Maya, o kahit anong banking app.
    </p>
  </div>
) : (
  <>
    <label>
      <span className="form-label">Channel</span>
      <select
        className="form-control"
        value={channel}
        onChange={(e) => setChannel(e.target.value)}
      >
        <option value="AUB">AUB (Asia United Bank)</option>
        <option value="GCash">GCash</option>
        <option value="Maya">Maya</option>
      </select>
    </label>
    <label>
      <span className="form-label">Payout account / AUB reference</span>
      <input
        className="form-control"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="Ilagay ang account details"
        required
      />
    </label>
    {error && <p className="text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={busy}>
      {busy ? "Submitting..." : "Submit Cash Out"}
    </Button>
  </>
)}
