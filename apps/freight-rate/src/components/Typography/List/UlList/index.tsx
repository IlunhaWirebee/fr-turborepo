import { cn } from '@/lib/utils';

export const UlList = ({
  listItems,
  ulClassName,
  liClassName,
}: {
  listItems: Array<React.ReactNode>;
  ulClassName?: string;
  liClassName?: string;
}) => {
  return (
    <ul className={cn('mt-3 text-gray-600', ulClassName)}>
      {listItems.map((listItem, index) => {
        return (
          <li className={cn('relative pl-4 mb-3', liClassName)} key={index}>
            <div className="w-[5px] h-[5px] rounded-full bg-gray-600 absolute top-[9px] left-0"></div>
            {listItem}
          </li>
        );
      })}
    </ul>
  );
};
