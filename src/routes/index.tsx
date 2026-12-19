      <main className="relative z-10 mx-auto max-w-5xl px-3 py-4 sm:px-4">
        {!showApp ? (
          <AuthGate
            onAuthenticated={(u) => {
              setUser(u);
              setIsGuest(false);
            }}
            onGuestPreview={() => {
              setUser(null);
              setIsGuest(true);
            }}
          />
        ) : (
          <>
            {user?.role === "admin" && <SuperAdminDock />}
            <EbyaheTapHub mode={activeTab} onSwitchMode={setActiveTab} />
          </>
        )}
      </main>
