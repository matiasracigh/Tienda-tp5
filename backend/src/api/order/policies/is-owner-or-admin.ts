/**
 * is-owner-or-admin policy
 */

export default async (policyContext, config, { strapi }) => {
  // Allow create action for all users (including guests)
  if (policyContext.request.method === 'POST') {
    return true;
  }

  // For all other actions, a user must be authenticated
  const { user } = policyContext.state;
  if (!user) {
    return false;
  }

  // Admins have full access
  if (user.role?.type === 'admin' || user.role?.name === 'admin') {
    return true;
  }

  // For findOne, update, delete, check if the user is the owner of the order
  const orderId = policyContext.params?.id;
  if (orderId) {
    const order = await strapi.entityService.findOne('api::order.order', orderId, {
      populate: ['user'],
    });

    if (order && order.user && order.user.id === user.id) {
      return true;
    }

    return false;
  }

  // For 'find' action (listing orders), let it pass.
  // The controller/service should handle filtering to only show user's own orders.
  return true;
};