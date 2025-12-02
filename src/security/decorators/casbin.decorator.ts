import { SetMetadata } from '@nestjs/common';

export const CASBIN_META_RESOURCE = 'casbin_resource';
export const CASBIN_META_ACTION = 'casbin_action';

export const CasbinPermissions = (resource: string, action: string) => {
  return SetMetadata(CASBIN_META_RESOURCE, resource);
};

export const CasbinResource = (resource: string) => {
  return SetMetadata(CASBIN_META_RESOURCE, resource);
};

export const CasbinAction = (action: string) => {
  return SetMetadata(CASBIN_META_ACTION, action);
};
