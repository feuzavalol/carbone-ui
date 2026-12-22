type CarbonResponse = {
    carbon_value: number
}

const EmptyCarbonResponse = () => {
    return { carbon_value: 0 }
}

export type { CarbonResponse }
export { EmptyCarbonResponse }