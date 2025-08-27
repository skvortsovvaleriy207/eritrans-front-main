const redirectInProfile = (userId, otherUserId) => {
    if (userId === otherUserId) {
        return '/account/profile'
    } else {
        return `/profile/${otherUserId}`
    }
}

export default redirectInProfile
