export const FeatureIconSlot = ({ icon: Icon, className = '' }) => {
  return (
    <div
      className={`w-14 h-14 bg-[#FEF8EC] rounded-[28px] border-8 border-freight-rate-primary-200 justify-center items-center inline-flex mx-auto ${className}`}
    >
      <Icon className="w-7 h-7 relative text-freight-rate-primary-600" />
    </div>
  );
};
