interface Props {
  fplId: number;
}

export async function DecisionTiles({ fplId }: Props) {
 

  return (
    <div className="grid grid-cols-1 gap-3">

    </div>
  );
}

export function DecisionTilesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3">
     
    </div>
  );
}
