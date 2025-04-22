import { Table } from '@/components/Shared/Table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { useShipmentDetails } from '@/hooks/useShipmentDetails';
import { format } from 'date-fns';
import parse from 'html-react-parser';

export const ShipmentHistoryLogs = ({ shipmentId }) => {
  const { getShipmentActivityLogs } = useShipmentDetails();
  const { isLoading, shipmentLogs } = getShipmentActivityLogs(shipmentId);

  return (
    <div className="flex flex-col gap-6">
      {isLoading && <LogsTableSkeleton shipmentActivityLogs={Array.from(Array(3).keys())} />}
      {!isLoading && <LogsTable shipmentActivityLogs={shipmentLogs} />}
    </div>
  );
};

const LogsTable = ({ shipmentActivityLogs }) => {
  return (
    <>
      <>
        <HeadingH4>History log</HeadingH4>
        <div className="xl:overflow-hidden overflow-x-auto ">
          <Table className="rounded-xl !shadow-none max-h-[552px] border-b">
            <Table.HeaderGroup className="rounded-t-[12px] grid sm:grid-cols-[191px_1fr] grid-cols-[180px_1fr]">
              <Table.HeaderCellSimple className="w-full min-w-[180px] sm:min-w-[191px] text-gray-600 px-3 sm:px-6 flex justify-start">
                Action type / Date / Time
              </Table.HeaderCellSimple>
              <Table.HeaderCellSimple className="w-full text-gray-600 px-3 sm:px-6 flex justify-start">
                Comment
              </Table.HeaderCellSimple>
            </Table.HeaderGroup>
            {!shipmentActivityLogs.length && (
              <>
                <Table.Row className="odd:bg-gray-50 last:rounded-b-[11px]">
                  <Table.Cell className="w-full sm:min-w-[191px] min-w-[180px] flex items-center justify-start px-3 sm:px-6">
                    <div>
                      <div className="text-sm text-gray-900 font-medium">No records </div>
                    </div>
                  </Table.Cell>
                </Table.Row>
              </>
            )}
            {!!shipmentActivityLogs.length &&
              shipmentActivityLogs.map((row, index) => {
                const activityDescription =
                  window?.innerWidth < 480
                    ? row.activityDescription.substring(0, 25)
                    : row.activityDescription.substring(0, 35);
                const sanitizedCutHtml = activityDescription.replace(
                  /<([^>]+@[^>]+)>/g,
                  '&lt;$1&gt;',
                );
                const sanitizedHtml = row.activityDescription?.replace(
                  /<([^>]+@[^>]+)>/g,
                  '&lt;$1&gt;',
                );
                return (
                  <Table.Row
                    key={index}
                    className="odd:bg-gray-50 last:rounded-b-[11px] grid  sm:grid-cols-[191px_1fr] grid-cols-[180px_1fr]"
                  >
                    <Table.Cell className="w-full sm:min-w-[191px] min-w-[180px] flex items-center justify-start px-3 sm:px-6">
                      <div>
                        <div className="text-sm text-gray-900 font-medium">{row.activityType}</div>
                        <div className="text-sm text-gray-600 font-normal">
                          {format(new Date(row.createdDate), 'MM.d.yy, h:mm a')}
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full flex justify-center flex-col px-3 sm:px-6">
                      <div className="text-sm text-gray-600 font-medium">
                        <TooltipProvider delayDuration={0}>
                          <Tooltip>
                            <TooltipTrigger asChild className="cursor-pointer">
                              <div>
                                {parse(sanitizedCutHtml)}{' '}
                                {window?.innerWidth < 480 && sanitizedCutHtml.length >= 25 && '...'}
                                {window?.innerWidth > 480 && sanitizedCutHtml.length >= 35 && '...'}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent
                              side={
                                window?.innerWidth && window?.innerWidth < 1024 ? 'bottom' : 'left'
                              }
                              className="bg-gray-900 text-white text-sm font-medium max-w-[300px]"
                            >
                              {parse(sanitizedHtml)}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
          </Table>
        </div>
      </>
    </>
  );
};
const LogsTableSkeleton = ({ shipmentActivityLogs }) => {
  return (
    <>
      {' '}
      <HeadingH4>History log</HeadingH4>
      <div className="xl:overflow-hidden overflow-x-auto">
        <Table className="rounded-xl xl:overflow-hidden shadow-none">
          <Table.HeaderGroup className="rounded-t-[12px] grid sm:grid-cols-[191px_1fr] grid-cols-[180px_1fr]">
            <Table.HeaderCellSimple className="w-full min-w-[180px] sm:min-w-[191px] text-gray-600 px-3 sm:px-6 flex justify-start">
              Action type / Date / Time
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full text-gray-600 px-6flex justify-start">
              Comment
            </Table.HeaderCellSimple>
          </Table.HeaderGroup>
          {shipmentActivityLogs.map((row, index) => {
            return (
              <Table.Row
                key={index}
                className="odd:bg-gray-50 last:rounded-b-[13px] grid  sm:grid-cols-[191px_1fr] grid-cols-[180px_1fr]"
              >
                <Table.Cell className="w-full min-w-[180px] sm:min-w-[191px] flex items-center justify-start px-3 sm:px-6 ">
                  <div>
                    <div className="w-[53px] h-5 bg-gray-200 animate-pulse rounded-md mb-0.5"></div>
                    <div className="sm:w-[114px] w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full flex justify-center flex-col px-3 sm:px-6 ">
                  <div className="sm:w-[150px] w-16 h-11 bg-gray-200 animate-pulse rounded-md"></div>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table>
      </div>
    </>
  );
};
