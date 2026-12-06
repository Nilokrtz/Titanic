import { formatarTopico } from "../../data/questaoMapper.js";

function TopicoBadge(props) {
  return (
    <span className="bg-red-800 px-2 py-1 text-xs font-bold text-white">
      {formatarTopico(props.topico)}
    </span>
  );
}

export default TopicoBadge;
