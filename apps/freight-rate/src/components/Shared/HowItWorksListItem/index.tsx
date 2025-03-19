export const HowItWorksListItem = ({ type, mainText }: { type: string; mainText: string }) => {
  return (
    <>
      <span className="font-bold">{type}</span> {mainText}
    </>
  );
};
