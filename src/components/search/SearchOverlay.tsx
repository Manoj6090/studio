'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Clock, MapPin } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MOCK_SUGGESTIONS = [
  "New York, NY",
  "London, UK",
  "Paris, France",
  "Tokyo, Japan",
  "Berlin, Germany"
];

export function SearchOverlay({ open, onOpenChange }: SearchOverlayProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>(MOCK_SUGGESTIONS);

  useEffect(() => {
    // Load recent searches from localStorage
    const storedSearches = localStorage.getItem('weatherwise_recent_searches');
    if (storedSearches) {
      setRecentSearches(JSON.parse(storedSearches));
    }
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredSuggestions(
        MOCK_SUGGESTIONS.filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    } else {
      setFilteredSuggestions(MOCK_SUGGESTIONS);
    }
  }, [searchTerm]);

  const handleSearch = (location: string) => {
    // Add to recent searches
    const updatedSearches = [location, ...recentSearches.filter(s => s !== location)].slice(0, 5);
    setRecentSearches(updatedSearches);
    localStorage.setItem('weatherwise_recent_searches', JSON.stringify(updatedSearches));
    
    // Placeholder for actual search navigation/action
    console.log(`Searching for: ${location}`);
    onOpenChange(false); // Close overlay after search
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px] p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl">Search Location</DialogTitle>
          <DialogDescription>Find weather forecasts for any city.</DialogDescription>
        </DialogHeader>
        <div className="p-6 pt-0">
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="E.g., 'San Francisco' or zip code"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>

          <ScrollArea className="h-[300px]">
            {searchTerm && filteredSuggestions.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Suggestions</h3>
                <ul className="space-y-1">
                  {filteredSuggestions.map((suggestion, index) => (
                    <li key={`sugg-${index}`}>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => handleSearch(suggestion)}>
                        <MapPin className="h-4 w-4 mr-2 text-primary" /> {suggestion}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {recentSearches.length > 0 && (
               <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Recent Searches</h3>
                <ul className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <li key={`recent-${index}`}>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => handleSearch(search)}>
                        <Clock className="h-4 w-4 mr-2" /> {search}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
             {!searchTerm && recentSearches.length === 0 && filteredSuggestions.length === 0 &&(
                <p className="text-sm text-muted-foreground text-center py-4">No recent searches. Start typing to find a location.</p>
             )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
