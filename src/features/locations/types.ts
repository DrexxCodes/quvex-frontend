export type LocationKind = 'state' | 'institution' | 'campus' | 'zone' | 'hub';

export interface LocationNode {
  id: string;
  kind: LocationKind;
  parentId: string | null;
  name: string;
  sortOrder: number;
}

export interface AdminLocation extends LocationNode {
  isActive: boolean;
}
