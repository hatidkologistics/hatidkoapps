<Button
  type="button"
  size="sm"
  className="bg-white text-slate-900 hover:bg-slate-100"
  onClick={() => setAction("deposit")}
>
  <Plus size={15} className="mr-1" />
  Cash In
</Button>

<Button
  type="button"
  size="sm"
  className="bg-white text-slate-900 hover:bg-slate-100"
  onClick={() => setAction("withdrawal")}
>
  <ArrowUpRight size={15} className="mr-1" />
  Cash Out
</Button>
