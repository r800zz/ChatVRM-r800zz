export const AssistantText = ({ message, isError }: { message: string; isError: boolean }) => {
  return (
    <div className="absolute bottom-0 left-0 mb-104  w-full">
      <div className="mx-auto max-w-4xl w-full p-16">
        <div className="bg-white rounded-8">
          <div className="px-24 py-8 bg-secondary rounded-t-8 text-white font-bold tracking-wider">
            CHARACTER
          </div>
          <div className="px-24 py-16">
            <div
              className={`text-secondary typography-16 font-bold ${isError ? "max-h-[40vh] overflow-y-auto whitespace-pre-line" : "line-clamp-4"}`}
              role={isError ? "alert" : undefined}
            >
              {isError ? message : message.replace(/\[([a-zA-Z]*?)\]/g, "")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
