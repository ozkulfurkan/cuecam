// Used automatically by Jest for 'expo-media-library'. Tests configure the
// permission flow with setMockGalleryPermission and inspect mockGallery.

type Permission = { granted: boolean; canAskAgain: boolean };

const state = {
  current: { granted: true, canAskAgain: true } as Permission,
  afterRequest: { granted: true, canAskAgain: true } as Permission,
  requests: 0,
};

export const mockGallery = {
  albums: new Map<string, string[]>(),
  /** Set to make the next save throw. */
  failWith: undefined as string | undefined,
  /** Ids passed to Asset#delete. */
  deleted: [] as string[],
};

export function setMockGalleryPermission(current: Permission, afterRequest: Permission = current) {
  state.current = current;
  state.afterRequest = afterRequest;
  state.requests = 0;
}

export const mockPermissionRequests = () => state.requests;

export async function getPermissionsAsync() {
  return state.current;
}

export async function requestPermissionsAsync() {
  state.requests += 1;
  state.current = state.afterRequest;
  return state.current;
}

function throwIfFailing() {
  if (mockGallery.failWith) throw new Error(mockGallery.failWith);
}

export class Album {
  constructor(readonly id: string) {}

  static async get(title: string) {
    return mockGallery.albums.has(title) ? new Album(title) : null;
  }

  static async create(name: string, uris: string[]) {
    throwIfFailing();
    mockGallery.albums.set(name, [...uris]);
    return new Album(name);
  }

  async getAssets() {
    return (mockGallery.albums.get(this.id) ?? []).map((uri) => new Asset(uri));
  }
}

export class Asset {
  constructor(readonly id: string) {}

  async getUri() {
    return this.id;
  }

  async getDuration() {
    return 12_000;
  }

  async getCreationTime() {
    return Date.UTC(2026, 10, 2, 12, 0);
  }

  async delete() {
    throwIfFailing();
    mockGallery.deleted.push(this.id);
    mockGallery.albums.forEach((uris, name) =>
      mockGallery.albums.set(
        name,
        uris.filter((uri) => uri !== this.id),
      ),
    );
  }

  static async create(uri: string, album?: Album) {
    throwIfFailing();
    if (album) mockGallery.albums.get(album.id)?.push(uri);
    return new Asset(uri);
  }
}
