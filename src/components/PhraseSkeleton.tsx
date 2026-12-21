/** Loading state: flat bars shaped like a phrase (Kannada line, roman line, English line). */
export default function PhraseSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading today's phrase" className="space-y-3">
      <div className="skeleton" style={{ height: 72, width: "70%" }} />
      <div className="skeleton" style={{ height: 20, width: "30%" }} />
      <div className="skeleton" style={{ height: 16, width: "40%" }} />
    </div>
  );
}
